// Mock data for budget planner
export const mockCategories = [
  { id: '1', name: 'Food & Dining', type: 'expense', isCustom: false, budgetLimit: 500 },
  { id: '2', name: 'Transportation', type: 'expense', isCustom: false, budgetLimit: 200 },
  { id: '3', name: 'Utilities', type: 'expense', isCustom: false, budgetLimit: 150 },
  { id: '4', name: 'Entertainment', type: 'expense', isCustom: false, budgetLimit: 100 },
  { id: '5', name: 'Healthcare', type: 'expense', isCustom: false, budgetLimit: 200 },
  { id: '6', name: 'Shopping', type: 'expense', isCustom: false, budgetLimit: 300 },
  { id: '7', name: 'Salary', type: 'income', isCustom: false, budgetLimit: null },
  { id: '8', name: 'Freelance', type: 'income', isCustom: false, budgetLimit: null },
  { id: '9', name: 'Investment Returns', type: 'income', isCustom: false, budgetLimit: null },
];

export const mockTransactions = [
  { id: '1', type: 'expense', amount: 45.50, category: 'Food & Dining', date: '2025-07-15', description: 'Grocery shopping' },
  { id: '2', type: 'income', amount: 3500, category: 'Salary', date: '2025-07-01', description: 'Monthly salary' },
  { id: '3', type: 'expense', amount: 80, category: 'Transportation', date: '2025-07-10', description: 'Gas refill' },
  { id: '4', type: 'expense', amount: 120, category: 'Utilities', date: '2025-07-05', description: 'Electricity bill' },
  { id: '5', type: 'income', amount: 500, category: 'Freelance', date: '2025-07-12', description: 'Website project' },
  { id: '6', type: 'expense', amount: 60, category: 'Entertainment', date: '2025-07-18', description: 'Movie tickets' },
  { id: '7', type: 'expense', amount: 150, category: 'Healthcare', date: '2025-07-08', description: 'Doctor visit' },
  { id: '8', type: 'expense', amount: 200, category: 'Shopping', date: '2025-07-20', description: 'Clothes' },
  { id: '9', type: 'expense', amount: 35, category: 'Food & Dining', date: '2025-07-22', description: 'Restaurant dinner' },
  { id: '10', type: 'expense', amount: 50, category: 'Transportation', date: '2025-07-25', description: 'Uber rides' },
];

// LocalStorage management for mock data
const STORAGE_KEYS = {
  TRANSACTIONS: 'budget_planner_transactions',
  CATEGORIES: 'budget_planner_categories',
};

export const loadFromStorage = (key, defaultData) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultData;
  } catch (error) {
    console.error('Error loading from storage:', error);
    return defaultData;
  }
};

export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
};

export const getTransactions = () => {
  return loadFromStorage(STORAGE_KEYS.TRANSACTIONS, mockTransactions);
};

export const getCategories = () => {
  return loadFromStorage(STORAGE_KEYS.CATEGORIES, mockCategories);
};

export const saveTransaction = (transaction) => {
  const transactions = getTransactions();
  const newTransaction = { ...transaction, id: Date.now().toString() };
  const updated = [newTransaction, ...transactions];
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, updated);
  return newTransaction;
};

export const deleteTransaction = (id) => {
  const transactions = getTransactions();
  const updated = transactions.filter(t => t.id !== id);
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, updated);
};

export const saveCategory = (category) => {
  const categories = getCategories();
  const newCategory = { ...category, id: Date.now().toString(), isCustom: true };
  const updated = [...categories, newCategory];
  saveToStorage(STORAGE_KEYS.CATEGORIES, updated);
  return newCategory;
};

export const updateCategoryBudget = (categoryId, budgetLimit) => {
  const categories = getCategories();
  const updated = categories.map(cat => 
    cat.id === categoryId ? { ...cat, budgetLimit } : cat
  );
  saveToStorage(STORAGE_KEYS.CATEGORIES, updated);
};

export const deleteCategory = (id) => {
  const categories = getCategories();
  const category = categories.find(c => c.id === id);
  if (category && !category.isCustom) {
    return false; // Cannot delete predefined categories
  }
  const updated = categories.filter(c => c.id !== id);
  saveToStorage(STORAGE_KEYS.CATEGORIES, updated);
  return true;
};
