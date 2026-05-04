import React, { useState } from 'react';
import { Expense } from '../types';
import { CategorySelect } from './CategorySelect';
import { CATEGORIES } from '../constants';

interface ExpensesTableProps {
  expenses: Expense[];
}

const getIcon = (type: Expense['iconType']) => {
  switch (type) {
    case 'flight': return 'flight';
    case 'hotel': return 'hotel';
    case 'food': return 'restaurant';
    case 'gift': return 'redeem';
    case 'car': return 'directions_car';
    case 'supplies': return 'shopping_bag';
    case 'shopping': return 'shopping_cart';
    case 'entertainment': return 'movie';
    case 'utilities': return 'bolt';
    case 'medical': return 'medical_services';
    case 'investment': return 'savings';
    default: return 'receipt_long';
  }
};

export const ExpensesTable: React.FC<ExpensesTableProps> = ({ expenses }) => {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [minPrice, setMinPrice] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;



  // Filter expenses
  const filteredExpenses = expenses.filter(expense => {
    let matchesDate = true;
    if (selectedDate) {
      const expDate = new Date(expense.date);
      const selDate = new Date(selectedDate);
      matchesDate = (
        expDate.getDate() === selDate.getDate() &&
        expDate.getMonth() === selDate.getMonth() &&
        expDate.getFullYear() === selDate.getFullYear()
      );
    }
    
    let matchesSearch = true;
    if (searchTerm) {
      matchesSearch = expense.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      expense.category.toLowerCase().includes(searchTerm.toLowerCase());
    }

    let matchesCategory = true;
    if (selectedCategory !== 'All Categories') {
      matchesCategory = expense.category === selectedCategory;
    }

    let matchesPrice = true;
    if (minPrice && !isNaN(Number(minPrice))) {
      matchesPrice = Math.abs(expense.amount) >= Number(minPrice);
    }

    return matchesDate && matchesSearch && matchesCategory && matchesPrice;
  });

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedExpenses = filteredExpenses.slice(startIndex, startIndex + itemsPerPage);

  const handlePrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  const handleClear = () => {
    setSelectedDate('');
    setSelectedCategory('All Categories');
    setMinPrice('');
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-8 h-full">
      
      {/* Sleek Horizontal Filter Bar */}
      <section className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm shadow-blue-500/5">
        <div className="flex items-end gap-6 flex-wrap md:flex-nowrap">
          <div className="flex-1 flex flex-col gap-2 min-w-[150px]">
            <label className="font-label-caps text-label-caps text-slate-400">DATE</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2F2FE4]">calendar_today</span>
              <input 
                type="date"
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#2F2FE4] focus:ring-0 text-sm font-body-sm text-slate-600 bg-slate-50/50" 
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-2 min-w-[150px]">
            <label className="font-label-caps text-label-caps text-slate-400">CATEGORY</label>
            <CategorySelect 
              value={selectedCategory}
              onChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}
              categories={['All Categories', ...CATEGORIES]}
            />
          </div>

          <div className="flex-1 flex flex-col gap-2 min-w-[150px]">
            <label className="font-label-caps text-label-caps text-slate-400">PRICE</label>
            <div className="relative group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2F2FE4] font-medium text-sm">₹</span>
              <input 
                type="number"
                placeholder="Min. Amount"
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#2F2FE4] focus:ring-0 text-sm font-body-sm text-slate-600 bg-slate-50/50" 
              />
            </div>
          </div>

          <div className="flex-[1.5] flex flex-col gap-2 min-w-[200px]">
            <label className="font-label-caps text-label-caps text-slate-400">DETAILS</label>
            <input 
              type="text" 
              placeholder="Search merchant, ID, or notes..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#2F2FE4] focus:ring-0 text-sm font-body-sm text-slate-600 bg-slate-50/50" 
            />
          </div>

          <div className="flex items-center gap-2">
            <button 
              disabled={status === 'loading'}
              onClick={async () => {
                setStatus('loading');
                try {
                  const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/spt';
                  const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                      action: 'log_expense',
                      timestamp: new Date().toISOString(),
                      filters: {
                        date: selectedDate,
                        category: selectedCategory,
                        minPrice: minPrice,
                        searchTerm: searchTerm
                      }
                    })
                  });
                  if (response.ok) {
                    setStatus('success');
                    // Reset fields after successful log
                    setSelectedDate('');
                    setSelectedCategory('All Categories');
                    setMinPrice('');
                    setSearchTerm('');
                    setTimeout(() => setStatus('idle'), 3000);
                  } else {
                    setStatus('error');
                    setTimeout(() => setStatus('idle'), 3000);
                  }
                } catch (err) {
                  console.error('Error triggering webhook:', err);
                  setStatus('error');
                  setTimeout(() => setStatus('idle'), 3000);
                }
              }}
              className={`px-8 py-2.5 rounded-lg font-semibold active:scale-95 transition-all h-[45px] shadow-lg flex items-center justify-center gap-2 whitespace-nowrap min-w-[140px] ${
                status === 'loading' ? 'bg-slate-400 cursor-not-allowed text-white shadow-none' :
                status === 'success' ? 'bg-emerald-500 text-white shadow-emerald-100' :
                status === 'error' ? 'bg-rose-500 text-white shadow-rose-100' :
                'bg-[#2F2FE4] text-white hover:bg-blue-700 shadow-blue-200'
              }`}
            >
              <span className={`material-symbols-outlined text-lg ${status === 'loading' ? 'animate-spin' : ''}`}>
                {status === 'loading' ? 'sync' : 
                 status === 'success' ? 'check_circle' : 
                 status === 'error' ? 'error' : 'add_circle'}
              </span>
              {status === 'loading' ? 'Logging...' : 
               status === 'success' ? 'Successful' : 
               status === 'error' ? 'Failed' : 'Log Expense'}
            </button>
          </div>
        </div>
      </section>

      {/* Transaction Table / List */}
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-6 py-4 font-label-caps text-label-caps text-slate-400">STATUS</th>
                <th className="px-6 py-4 font-label-caps text-label-caps text-slate-400">TRANSACTION</th>
                <th className="px-6 py-4 font-label-caps text-label-caps text-slate-400">CATEGORY</th>
                <th className="px-6 py-4 font-label-caps text-label-caps text-slate-400">DATE</th>
                <th className="px-6 py-4 font-label-caps text-label-caps text-slate-400 text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginatedExpenses.length > 0 ? (
                paginatedExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      {expense.status === 'Approved' ? (
                        <span className="bg-green-50 text-green-600 text-[10px] font-bold px-2 py-1 rounded uppercase">Completed</span>
                      ) : (
                        <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-2 py-1 rounded uppercase">Pending</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${expense.status === 'Approved' ? 'bg-blue-50 text-[#2F2FE4]' : 'bg-slate-50 text-slate-600'}`}>
                          <span className="material-symbols-outlined">{getIcon(expense.iconType)}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{expense.company}</p>
                          <p className="text-xs text-slate-400">Transaction ID: #{expense.id.split('-')[0]}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-body-sm text-slate-600">{expense.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-body-sm text-slate-600">{expense.date}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-bold ${expense.amount > 0 ? 'text-green-600' : 'text-slate-800'}`}>
                        {expense.amount < 0 ? '-' : '+'}₹{Math.abs(expense.amount).toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <span className="material-symbols-outlined text-4xl mb-3 opacity-30">filter_list_off</span>
                    <p className="text-sm">No transactions found matching your filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-slate-50/30 flex items-center justify-between border-t border-slate-50">
          <p className="text-sm text-slate-400">
            Showing {filteredExpenses.length > 0 ? startIndex + 1 : 0}-{Math.min(startIndex + itemsPerPage, filteredExpenses.length)} of {filteredExpenses.length} transactions
          </p>
          <div className="flex gap-2">
            <button 
              onClick={handlePrev}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all disabled:opacity-50"
            >
              Previous
            </button>
            <button 
              onClick={handleNext}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-4 py-2 text-sm font-semibold text-[#2F2FE4] bg-[#2F2FE4]/5 rounded-lg hover:bg-[#2F2FE4]/10 transition-all disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};