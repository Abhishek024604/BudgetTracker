import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart3, PieChart } from 'lucide-react';

const Charts = ({ transactions, categories }) => {
  // Calculate expense by category for charts
  const expenseByCategory = useMemo(() => {
    const data = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        data[t.category] = (data[t.category] || 0) + t.amount;
      });
    return Object.entries(data)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const totalExpense = expenseByCategory.reduce((sum, item) => sum + item.amount, 0);

  // Colors for different categories
  const colors = [
    'from-red-400 to-red-500',
    'from-orange-400 to-orange-500',
    'from-amber-400 to-amber-500',
    'from-yellow-400 to-yellow-500',
    'from-lime-400 to-lime-500',
    'from-green-400 to-green-500',
    'from-teal-400 to-teal-500',
    'from-cyan-400 to-cyan-500',
    'from-blue-400 to-blue-500',
  ];

  const pieColors = [
    'bg-red-400',
    'bg-orange-400',
    'bg-amber-400',
    'bg-yellow-400',
    'bg-lime-400',
    'bg-green-400',
    'bg-teal-400',
    'bg-cyan-400',
    'bg-blue-400',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <Card className="bg-white shadow-sm transition-all hover:shadow-md">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Expenses by Category
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {expenseByCategory.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No expense data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {expenseByCategory.map((item, index) => {
                const percentage = (item.amount / totalExpense) * 100;
                return (
                  <div key={item.category} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">{item.category}</span>
                      <span className="text-gray-600">${item.amount.toFixed(2)}</span>
                    </div>
                    <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                      <div
                        className={`h-full bg-gradient-to-r ${colors[index % colors.length]} transition-all duration-500 flex items-center justify-end pr-3`}
                        style={{ width: `${percentage}%` }}
                      >
                        <span className="text-xs font-semibold text-white">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pie Chart (Visual Representation) */}
      <Card className="bg-white shadow-sm transition-all hover:shadow-md">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <PieChart className="w-5 h-5 text-blue-600" />
            Expense Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {expenseByCategory.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <PieChart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No expense data available</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Simple pie chart visualization using flex */}
              <div className="flex flex-col items-center">
                <div className="relative w-48 h-48 rounded-full overflow-hidden" style={{ background: 'conic-gradient(' + 
                  expenseByCategory.map((item, index) => {
                    const startPercentage = expenseByCategory
                      .slice(0, index)
                      .reduce((sum, i) => sum + (i.amount / totalExpense) * 100, 0);
                    const endPercentage = startPercentage + (item.amount / totalExpense) * 100;
                    const color = [
                      '#f87171', '#fb923c', '#fbbf24', '#fde047',
                      '#bef264', '#4ade80', '#2dd4bf', '#22d3ee', '#60a5fa'
                    ][index % 9];
                    return `${color} ${startPercentage}% ${endPercentage}%`;
                  }).join(', ') + ')'
                }}>
                  <div className="absolute inset-8 bg-white rounded-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-800">${totalExpense.toFixed(0)}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-1 gap-2">
                {expenseByCategory.map((item, index) => {
                  const percentage = (item.amount / totalExpense) * 100;
                  return (
                    <div key={item.category} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${pieColors[index % pieColors.length]}`}></div>
                        <span className="text-sm font-medium text-gray-700">{item.category}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-800">${item.amount.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Charts;
