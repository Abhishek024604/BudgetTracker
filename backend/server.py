from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, validator
from typing import List, Optional
from datetime import datetime
from bson import ObjectId


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class TransactionCreate(BaseModel):
    type: str
    amount: float
    category: str
    date: str
    description: str

    @validator('type')
    def validate_type(cls, v):
        if v not in ['income', 'expense']:
            raise ValueError('Type must be income or expense')
        return v

    @validator('amount')
    def validate_amount(cls, v):
        if v <= 0:
            raise ValueError('Amount must be positive')
        return v

class Transaction(TransactionCreate):
    id: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class CategoryCreate(BaseModel):
    name: str
    type: str
    budgetLimit: Optional[float] = None

    @validator('type')
    def validate_type(cls, v):
        if v not in ['income', 'expense']:
            raise ValueError('Type must be income or expense')
        return v

class Category(CategoryCreate):
    id: str
    isCustom: bool = True
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class BudgetLimitUpdate(BaseModel):
    budgetLimit: float

    @validator('budgetLimit')
    def validate_budget(cls, v):
        if v < 0:
            raise ValueError('Budget limit must be non-negative')
        return v

class Settings(BaseModel):
    totalBudgetLimit: float

    @validator('totalBudgetLimit')
    def validate_total_budget(cls, v):
        if v < 0:
            raise ValueError('Total budget limit must be non-negative')
        return v


# Initialize predefined categories
async def initialize_categories():
    existing_count = await db.categories.count_documents({})
    if existing_count == 0:
        predefined_categories = [
            {"name": "Food & Dining", "type": "expense", "isCustom": False, "budgetLimit": 500, "createdAt": datetime.utcnow()},
            {"name": "Transportation", "type": "expense", "isCustom": False, "budgetLimit": 200, "createdAt": datetime.utcnow()},
            {"name": "Utilities", "type": "expense", "isCustom": False, "budgetLimit": 150, "createdAt": datetime.utcnow()},
            {"name": "Entertainment", "type": "expense", "isCustom": False, "budgetLimit": 100, "createdAt": datetime.utcnow()},
            {"name": "Healthcare", "type": "expense", "isCustom": False, "budgetLimit": 200, "createdAt": datetime.utcnow()},
            {"name": "Shopping", "type": "expense", "isCustom": False, "budgetLimit": 300, "createdAt": datetime.utcnow()},
            {"name": "Salary", "type": "income", "isCustom": False, "budgetLimit": None, "createdAt": datetime.utcnow()},
            {"name": "Freelance", "type": "income", "isCustom": False, "budgetLimit": None, "createdAt": datetime.utcnow()},
            {"name": "Investment Returns", "type": "income", "isCustom": False, "budgetLimit": None, "createdAt": datetime.utcnow()},
        ]
        await db.categories.insert_many(predefined_categories)
        logger.info("Initialized predefined categories")


# Transactions Endpoints
@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions():
    transactions = await db.transactions.find().to_list(1000)
    return [
        Transaction(
            id=str(t["_id"]),
            type=t["type"],
            amount=t["amount"],
            category=t["category"],
            date=t["date"],
            description=t["description"],
            createdAt=t.get("createdAt", datetime.utcnow())
        )
        for t in transactions
    ]

@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction: TransactionCreate):
    transaction_dict = transaction.dict()
    transaction_dict["createdAt"] = datetime.utcnow()
    
    result = await db.transactions.insert_one(transaction_dict)
    
    return Transaction(
        id=str(result.inserted_id),
        **transaction.dict(),
        createdAt=transaction_dict["createdAt"]
    )

@api_router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str):
    try:
        result = await db.transactions.delete_one({"_id": ObjectId(transaction_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Transaction not found")
        return {"message": "Transaction deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# Categories Endpoints
@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find().to_list(1000)
    return [
        Category(
            id=str(c["_id"]),
            name=c["name"],
            type=c["type"],
            isCustom=c.get("isCustom", True),
            budgetLimit=c.get("budgetLimit"),
            createdAt=c.get("createdAt", datetime.utcnow())
        )
        for c in categories
    ]

@api_router.post("/categories", response_model=Category)
async def create_category(category: CategoryCreate):
    # Check if category with same name exists
    existing = await db.categories.find_one({"name": category.name})
    if existing:
        raise HTTPException(status_code=409, detail="Category already exists")
    
    category_dict = category.dict()
    category_dict["isCustom"] = True
    category_dict["createdAt"] = datetime.utcnow()
    
    result = await db.categories.insert_one(category_dict)
    
    return Category(
        id=str(result.inserted_id),
        **category.dict(),
        isCustom=True,
        createdAt=category_dict["createdAt"]
    )

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str):
    try:
        category = await db.categories.find_one({"_id": ObjectId(category_id)})
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        if not category.get("isCustom", True):
            raise HTTPException(status_code=400, detail="Cannot delete predefined categories")
        
        await db.categories.delete_one({"_id": ObjectId(category_id)})
        return {"message": "Category deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.put("/categories/{category_id}/budget")
async def update_category_budget(category_id: str, update: BudgetLimitUpdate):
    try:
        result = await db.categories.update_one(
            {"_id": ObjectId(category_id)},
            {"$set": {"budgetLimit": update.budgetLimit}}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Category not found")
        return {"message": "Budget limit updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# Settings Endpoints
@api_router.get("/settings/budget")
async def get_budget_settings():
    settings = await db.settings.find_one({"type": "budget"})
    if not settings:
        # Return default value if not set
        return {"totalBudgetLimit": 0}
    return {"totalBudgetLimit": settings.get("totalBudgetLimit", 0)}

@api_router.put("/settings/budget")
async def update_budget_settings(settings: Settings):
    try:
        await db.settings.update_one(
            {"type": "budget"},
            {"$set": {"totalBudgetLimit": settings.totalBudgetLimit}},
            upsert=True
        )
        return {"message": "Total budget limit updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Budget Planner API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    await initialize_categories()
    logger.info("Database initialized")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
