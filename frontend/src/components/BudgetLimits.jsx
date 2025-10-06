import { useState, useEffect, useMemo } from 'react';
import { getCategories, getTransactions, updateCategoryBudget, getBudgetSettings, updateBudgetSettings } from '../services/api';
import { Target, DollarSign, AlertCircle, TrendingUp, Edit2, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Progress } from './ui/progress';
import { useToast } from '../hooks/use-toast';

const BudgetLimits = () => {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [totalBudgetLimit, setTotalBudgetLimit] = useState(0);
  const [editingTotalBudget, setEditingTotalBudget] = useState(false);
  const [totalBudgetEditValue, setTotalBudgetEditValue] = useState('');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [categoriesData, transactionsData, budgetSettings] = await Promise.all([
        getCategories(),
        getTransactions(),
        getBudgetSettings()
      ]);
      setCategories(categoriesData);
      setTransactions(transactionsData);
      setTotalBudgetLimit(budgetSettings.totalBudgetLimit || 0);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load budget data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setEditValue(category.budgetLimit || '');
  };

  const handleSave = async (categoryId) => {
    const value = parseFloat(editValue);
    if (isNaN(value) || value < 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid positive number',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateCategoryBudget(categoryId, value);
      setEditingId(null);
      loadData();
      
      toast({
        title: 'Success',
        description: 'Budget limit updated successfully',
      });
    } catch (error) {
      console.error('Error updating budget:', error);
      toast({
        title: 'Error',
        description: 'Failed to update budget limit',
        variant: 'destructive',
      });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleEditTotalBudget = () => {
    setEditingTotalBudget(true);
    setTotalBudgetEditValue(totalBudgetLimit);
  };

  const handleSaveTotalBudget = async () => {
    const value = parseFloat(totalBudgetEditValue);
    if (isNaN(value) || value < 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid positive number',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateBudgetSettings(value);
      setTotalBudgetLimit(value);
      setEditingTotalBudget(false);
      
      toast({
        title: 'Success',
        description: 'Total budget limit updated successfully',
      });
    } catch (error) {
      console.error('Error updating total budget:', error);
      toast({
        title: 'Error',
        description: 'Failed to update total budget limit',
        variant: 'destructive',
      });
    }
  };

  const handleCancelTotalBudget = () => {
    setEditingTotalBudget(false);
    setTotalBudgetEditValue('');
  };

  // Calculate spending for current month
  const monthlySpending = useMemo(() => {
    const spending = {};
    transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(selectedMonth))
      .forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + t.amount;
      });
    return spending;
  }, [transactions, selectedMonth]);

  // Expense categories with budget info
  const expenseCategories = useMemo(() => {
    return categories
      .filter(cat => cat.type === 'expense')
      .map(cat => {
        const spent = monthlySpending[cat.name] || 0;
        const limit = cat.budgetLimit || 0;
        const percentage = limit > 0 ? (spent / limit) * 100 : 0;
        return {
          ...cat,
          spent,
          percentage,
          status: percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'safe',
        };
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [categories, monthlySpending]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'exceeded': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-amber-600 bg-amber-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case 'exceeded': return 'bg-red-500';
      case 'warning': return 'bg-amber-500';
      default: return 'bg-green-500';
    }
  };

  const categoriesBudgetSum = expenseCategories.reduce((sum, cat) => sum + (cat.budgetLimit || 0), 0);
  const totalSpent = expenseCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const totalBudget = totalBudgetLimit > 0 ? totalBudgetLimit : categoriesBudgetSum;
  const totalPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading budget data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Budget Limits</h2>
        <p className="text-gray-600 mt-1">Set and track spending limits for each category</p>
      </div>

      {/* Month Selector */}
      <Card className="bg-white shadow-sm">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Viewing Month:</span>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-48"
            />
          </div>
        </CardContent>
      </Card>

      {/* Overall Budget Summary */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-sm">
        <CardHeader className="border-b border-blue-100">
          <CardTitle className="flex items-center justify-between text-blue-800">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Overall Budget
            </div>
            {!editingTotalBudget && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleEditTotalBudget}
                className="text-blue-600 border-blue-300 hover:bg-blue-100"
              >
                <Edit2 className="w-4 h-4 mr-1" />
                Edit Total Budget
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Spent</p>
                <p className="text-3xl font-bold text-blue-800">${totalSpent.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-600">Total Budget</p>
                {editingTotalBudget ? (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="relative">
                      <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="number"
                        step="0.01"
                        value={totalBudgetEditValue}
                        onChange={(e) => setTotalBudgetEditValue(e.target.value)}
                        className="w-40 pl-7 h-10 text-right"
                        autoFocus
                      />
                    </div>
                    <Button
                      size="sm"
                      onClick={handleSaveTotalBudget}
                      className="h-10 bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelTotalBudget}
                      className="h-10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <p className="text-3xl font-bold text-blue-800">${totalBudget.toFixed(2)}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-700">Overall Progress</span>
                <span className="font-semibold text-blue-800">{totalPercentage.toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-blue-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    totalPercentage >= 100 ? 'bg-red-500' : totalPercentage >= 80 ? 'bg-amber-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(totalPercentage, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Budget List */}
      <Card className="bg-white shadow-sm">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-gray-800">Category Budgets</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {expenseCategories.map(category => (
              <div
                key={category.id}
                className="p-4 rounded-lg border border-gray-100 hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-800">{category.name}</h3>
                      {category.status !== 'safe' && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(category.status)}`}>
                          {category.status === 'exceeded' ? 'Exceeded' : 'Warning'}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      ${category.spent.toFixed(2)} of ${(category.budgetLimit || 0).toFixed(2)} spent
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingId === category.id ? (
                      <>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            type="number"
                            step="0.01"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-32 pl-7 h-9"
                            autoFocus
                          />
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleSave(category.id)}
                          className="h-9 bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancel}
                          className="h-9"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(category)}
                        className="h-9"
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit Limit
                      </Button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{category.percentage.toFixed(1)}% used</span>
                    <span>${((category.budgetLimit || 0) - category.spent).toFixed(2)} remaining</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${getProgressColor(category.status)}`}
                      style={{ width: `${Math.min(category.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BudgetLimits;
