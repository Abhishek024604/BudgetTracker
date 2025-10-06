# Budget Planner - Backend Integration Contracts

## API Endpoints

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create new transaction
  - Body: `{ type, amount, category, date, description }`
- `DELETE /api/transactions/{id}` - Delete transaction

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category
  - Body: `{ name, type, budgetLimit? }`
- `DELETE /api/categories/{id}` - Delete custom category (predefined cannot be deleted)
- `PUT /api/categories/{id}/budget` - Update category budget limit
  - Body: `{ budgetLimit }`

## Mock Data to Replace

### From mock.js:
1. **getTransactions()** - Replace with API call to `/api/transactions`
2. **getCategories()** - Replace with API call to `/api/categories`
3. **saveTransaction()** - Replace with POST to `/api/transactions`
4. **deleteTransaction()** - Replace with DELETE to `/api/transactions/{id}`
5. **saveCategory()** - Replace with POST to `/api/categories`
6. **deleteCategory()** - Replace with DELETE to `/api/categories/{id}`
7. **updateCategoryBudget()** - Replace with PUT to `/api/categories/{id}/budget`

## MongoDB Models

### Transaction Model
```
{
  _id: ObjectId,
  type: string (income/expense),
  amount: float,
  category: string,
  date: string (YYYY-MM-DD),
  description: string,
  createdAt: datetime
}
```

### Category Model
```
{
  _id: ObjectId,
  name: string,
  type: string (income/expense),
  isCustom: boolean,
  budgetLimit: float (nullable),
  createdAt: datetime
}
```

## Backend Implementation Steps

1. Create MongoDB models (Transaction, Category)
2. Initialize predefined categories on first run
3. Implement CRUD endpoints with error handling
4. Add validation for:
   - Amount must be positive
   - Category name must be unique
   - Predefined categories cannot be deleted
   - Date format validation

## Frontend Integration

### Files to Update:
1. **Dashboard.jsx** - Replace mock calls with axios API calls
2. **AddTransaction.jsx** - Replace saveTransaction with API call
3. **TransactionList.jsx** - Replace getTransactions, deleteTransaction with API calls
4. **Categories.jsx** - Replace getCategories, saveCategory, deleteCategory with API calls
5. **BudgetLimits.jsx** - Replace getCategories, updateCategoryBudget with API calls

### Integration Pattern:
- Use axios for all API calls
- Add loading states during API calls
- Show error messages using toast on API failures
- Refresh data after successful mutations
- Remove mock.js imports and replace with API service

## Error Handling
- 400: Invalid input data
- 404: Resource not found
- 409: Duplicate category name
- 500: Server error
