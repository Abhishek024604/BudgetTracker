import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Transactions API
export const getTransactions = async () => {
  const response = await axios.get(`${API}/transactions`);
  return response.data;
};

export const createTransaction = async (transaction) => {
  const response = await axios.post(`${API}/transactions`, transaction);
  return response.data;
};

export const deleteTransaction = async (id) => {
  const response = await axios.delete(`${API}/transactions/${id}`);
  return response.data;
};

// Categories API
export const getCategories = async () => {
  const response = await axios.get(`${API}/categories`);
  return response.data;
};

export const createCategory = async (category) => {
  const response = await axios.post(`${API}/categories`, category);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await axios.delete(`${API}/categories/${id}`);
  return response.data;
};

export const updateCategoryBudget = async (id, budgetLimit) => {
  const response = await axios.put(`${API}/categories/${id}/budget`, { budgetLimit });
  return response.data;
};

// Settings API
export const getBudgetSettings = async () => {
  const response = await axios.get(`${API}/settings/budget`);
  return response.data;
};

export const updateBudgetSettings = async (totalBudgetLimit) => {
  const response = await axios.put(`${API}/settings/budget`, { totalBudgetLimit });
  return response.data;
};
