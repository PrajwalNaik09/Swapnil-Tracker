import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as BarTooltip
} from 'recharts';
import { Expense } from '../types';

interface AnalyticsPageProps {
  expenses: Expense[];
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ expenses }) => {

  // 1. Process Data for Category Summary (Pie Chart)
  const categorySummary = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach(exp => {
      const cat = exp.category || 'Uncategorized'; 
      const amt = exp.amount || 0;
      map.set(cat, (map.get(cat) || 0) + amt);
    });
    return Array.from(map, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  // 2. Process Data for Daily Trend (Dynamic Bar Chart)
  const dailyData = useMemo(() => {
    const map = new Map<string, number>();

    expenses.forEach(exp => {
      const rawDate = exp.date ? exp.date.trim() : '';
      if (!rawDate) return;

      // exp.date is already normalized to YYYY-MM-DD in App.tsx
      const dateObj = new Date(rawDate);

      if (dateObj && !isNaN(dateObj.getTime())) {
        // SortKey: YYYY-MM-DD
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const sortKey = `${year}-${month}-${day}`;

        map.set(sortKey, (map.get(sortKey) || 0) + exp.amount);
      }
    });

    const result = Array.from(map, ([sortKey, value]) => {
      const [y, m, d] = sortKey.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return {
        name: date.toLocaleDateString('default', { month: 'short', day: 'numeric' }), // e.g. "Dec 9"
        fullDate: sortKey,
        value: value
      };
    });

    // Strict Chronological Sort
    return result.sort((a, b) => a.fullDate.localeCompare(b.fullDate));
  }, [expenses]);

  // Calculate Chart Width for Horizontal Scrolling
  const chartWidth = useMemo(() => {
    // 60px per bar, or minimum container width
    const calculatedWidth = dailyData.length * 60;
    return Math.max(calculatedWidth, 800); // Ensures chart fills space or scrolls if larger
  }, [dailyData]);

  // 3. Process Category Deep Dive (Rankings)
  const categoryDeepDive = useMemo(() => {
    const groups: Record<string, Record<string, number>> = {};

    expenses.forEach(exp => {
      const cat = exp.category || 'Other';
      const desc = exp.company || 'Unknown';
      const amt = exp.amount || 0;

      if (!groups[cat]) groups[cat] = {};
      if (!groups[cat][desc]) groups[cat][desc] = 0;
      groups[cat][desc] += amt;
    });

    const categories = Object.keys(groups).map(catName => {
      const descMap = groups[catName];
      const items = Object.keys(descMap).map(desc => ({
        name: desc,
        value: descMap[desc]
      })).sort((a, b) => b.value - a.value);

      const totalCategorySpend = items.reduce((acc, i) => acc + i.value, 0);

      return {
        categoryName: catName,
        total: totalCategorySpend,
        items: items,
        topItem: items.length > 0 ? items[0] : null
      };
    });

    return categories.sort((a, b) => b.total - a.total);
  }, [expenses]);

  const COLORS = ['#2F2FE4', '#4B4BF2', '#6767F5', '#8383F8', '#9F9FFB', '#BCBCFD', '#D8D8FE'];

  return (
    <div className="flex flex-col gap-8 h-full overflow-y-auto no-scrollbar pb-10">

      <div className="flex flex-col">
        <h2 className="text-3xl font-bold text-[#2F2FE4] mb-2">Analytics Report</h2>
        <p className="text-slate-400 text-sm font-medium">Daily trends and detailed category breakdowns.</p>
      </div>

      {/* SECTION 1: Daily Spending Trend (Dynamic Bar Chart) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 bg-blue-50 rounded-lg flex items-center justify-center">
            <span className="material-symbols-outlined text-[#2F2FE4]" style={{ fontSize: '18px' }}>calendar_today</span>
          </div>
          <div>
            <h3 className="font-h3 text-h3 text-[#2F2FE4]">Daily Spending Activity</h3>
            <p className="font-body-sm text-sm text-slate-400">Total transaction volume per day (Scroll to view history)</p>
          </div>
        </div>

        {/* Horizontal Scroll Wrapper */}
        <div className="w-full overflow-x-auto pb-4">
          <div style={{ width: `${chartWidth}px`, height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(value) => `${value}`}
                />
                <BarTooltip
                  cursor={{ fill: '#eff6ff' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => [`₹${value.toFixed(2)}`, 'Total Spent']}
                  labelStyle={{ color: '#2F2FE4', marginBottom: '0.25rem', fontWeight: 'bold' }}
                />
                <Bar
                  dataKey="value"
                  fill="#2F2FE4"
                  radius={[6, 6, 0, 0]}
                  animationDuration={1000}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SECTION 2: Split Layout - Distribution & Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Distribution Pie Chart */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center min-h-[300px] h-fit sticky top-0">
          <div className="w-full flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[#2F2FE4]" style={{ fontSize: '18px' }}>pie_chart</span>
            </div>
            <h3 className="font-h3 text-sm text-[#2F2FE4]">Total Distribution</h3>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySummary}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categorySummary.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value: number) => [`₹${value.toFixed(2)}`, 'Spent']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center text-xs mt-4">
            {categorySummary.slice(0, 5).map((entry, index) => (
              <div key={index} className="flex items-center gap-1.5 px-2 py-1 bg-blue-50/50 rounded-lg">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="text-slate-600 font-body-sm text-sm truncate max-w-[80px] font-medium">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Deep Dive Rankings */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="font-h3 text-lg text-[#2F2FE4]">Category Deep Dive</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categoryDeepDive.map((cat, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col h-[320px]">

                {/* Card Header */}
                <div className="flex justify-between items-start mb-4 pb-4 border-b border-blue-50">
                  <div>
                    <h4 className="font-h3 text-[#2F2FE4] truncate max-w-[150px]" title={cat.categoryName}>{cat.categoryName}</h4>
                    <span className="font-body-sm text-xs text-slate-400">Total: ₹{cat.total.toFixed(0)}</span>
                  </div>
                  <div className="bg-[#2F2FE4] px-2 py-1 rounded-lg font-body-sm text-xs font-bold text-white shadow-sm">
                    RANK #{idx + 1}
                  </div>
                </div>

                {/* Top Item Highlight */}
                {cat.topItem && (
                  <div className="mb-4 bg-[#2F2FE4] rounded-xl p-3 text-white flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="material-symbols-outlined text-white/80 flex-shrink-0" style={{ fontSize: '16px' }}>workspace_premium</span>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[9px] uppercase font-black tracking-widest text-white/60">Highest Item</span>
                        <span className="font-body-sm text-sm font-bold truncate pr-2">{cat.topItem.name}</span>
                      </div>
                    </div>
                    <span className="font-body-md text-sm font-bold whitespace-nowrap pl-2 border-l border-white/20">₹{cat.topItem.value.toFixed(0)}</span>
                  </div>
                )}

                {/* Scrollable Ranking List */}
                <div className="flex-1 overflow-y-auto no-scrollbar pr-1">
                  <table className="w-full text-sm font-body-sm">
                    <tbody>
                      {cat.items.map((item, itemIdx) => (
                        <tr key={itemIdx} className="border-b border-slate-50 last:border-0 group">
                          <td className="py-2.5 text-slate-500 group-hover:text-slate-900 transition-colors w-full truncate max-w-[120px] text-xs">
                            {itemIdx + 1}. {item.name}
                          </td>
                          <td className="py-2.5 text-right font-bold text-[#2F2FE4] whitespace-nowrap text-xs">
                            ₹{item.value.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};