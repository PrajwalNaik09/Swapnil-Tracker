import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';

// Recharts imports removed as they are used in AnalyticsPage directly
import { Sidebar } from './components/Sidebar';
import { BalanceCard } from './components/BalanceCard';
import { BudgetCard } from './components/BudgetCard';
import { ExpensesTable } from './components/ExpensesTable';
import { AnalyticsPage } from './components/AnalyticsPage';
import { MonthPicker } from './components/MonthPicker';
import { AddBudgetModal } from './components/AddBudgetModal';
import { CURRENT_USER, BUDGETS as INITIAL_BUDGETS, EXPENSES as INITIAL_EXPENSES, CATEGORIES } from './constants';
import { Expense, Budget, UserProfile } from './types';



// Updated URL to pull latest data
const CSV_URL = 'https://docs.google.com/spreadsheets/d/1XjJElXGkTaho1UMMB63c0xmiEqFL2JwrUdK8T01I0DY/gviz/tq?tqx=out:csv';

const getIconType = (category: string): Expense['iconType'] => {
  const lowerCat = category.toLowerCase();
  if (lowerCat.includes('flight') || lowerCat.includes('air') || lowerCat.includes('airport')) return 'flight';
  if (lowerCat.includes('hotel') || lowerCat.includes('bnb') || lowerCat.includes('rent')) return 'hotel';
  if (lowerCat.includes('food') || lowerCat.includes('restaurant') || lowerCat.includes('grocery') || lowerCat.includes('pizza') || lowerCat.includes('cake') || lowerCat.includes('dosa') || lowerCat.includes('biryani') || lowerCat.includes('sugar') || lowerCat.includes('blinkit') || lowerCat.includes('lunch') || lowerCat.includes('biscuit') || lowerCat.includes('roll') || lowerCat.includes('mojito') || lowerCat.includes('sprite')) return 'food';
  if (lowerCat.includes('gift') || lowerCat.includes('rani')) return 'gift';
  if (lowerCat.includes('uber') || lowerCat.includes('taxi') || lowerCat.includes('car') || lowerCat.includes('fuel') || lowerCat.includes('rapido') || lowerCat.includes('bus') || lowerCat.includes('auto') || lowerCat.includes('toto') || lowerCat.includes('cab')) return 'car';
  if (lowerCat.includes('recharge') || lowerCat.includes('jio') || lowerCat.includes('bill')) return 'utilities';
  if (lowerCat.includes('shopping') || lowerCat.includes('dress') || lowerCat.includes('kurti') || lowerCat.includes('bra') || lowerCat.includes('soap') || lowerCat.includes('v2')) return 'shopping';
  if (lowerCat.includes('movie') || lowerCat.includes('game')) return 'entertainment';
  if (lowerCat.includes('medical') || lowerCat.includes('dr') || lowerCat.includes('doctor') || lowerCat.includes('shampoo')) return 'medical';
  if (lowerCat.includes('deposit') || lowerCat.includes('rd') || lowerCat.includes('savings')) return 'investment';
  return 'misc';
};

const getCategory = (desc: string): string => {
  const lowerDesc = desc.toLowerCase();
  if (lowerDesc.includes('flight') || lowerDesc.includes('air') || lowerDesc.includes('airport')) return 'Travel';
  if (lowerDesc.includes('rent') || lowerDesc.includes('pg') || lowerDesc.includes('hotel')) return 'Utilities';
  if (lowerDesc.includes('food') || lowerDesc.includes('restaurant') || lowerDesc.includes('pizza') || lowerDesc.includes('cake') || lowerDesc.includes('dosa') || lowerDesc.includes('biryani') || lowerDesc.includes('lunch') || lowerDesc.includes('biscuit') || lowerDesc.includes('mojito') || lowerDesc.includes('sprite') || lowerDesc.includes('roll')) return 'Food';
  if (lowerDesc.includes('grocery') || lowerDesc.includes('groceries') || lowerDesc.includes('blinkit') || lowerDesc.includes('more')) return 'Groceries';
  if (lowerDesc.includes('uber') || lowerDesc.includes('taxi') || lowerDesc.includes('car') || lowerDesc.includes('fuel') || lowerDesc.includes('rapido') || lowerDesc.includes('bus') || lowerDesc.includes('auto') || lowerDesc.includes('toto') || lowerDesc.includes('cab')) return 'Travel';
  if (lowerDesc.includes('recharge') || lowerDesc.includes('jio') || lowerDesc.includes('bill')) return 'Utilities';
  if (lowerDesc.includes('shopping') || lowerDesc.includes('dress') || lowerDesc.includes('kurti') || lowerDesc.includes('bra') || lowerDesc.includes('v2')) return 'Shopping';
  if (lowerDesc.includes('medical') || lowerDesc.includes('dr') || lowerDesc.includes('shampoo')) return 'Medical';
  if (lowerDesc.includes('deposit') || lowerDesc.includes('rd') || lowerDesc.includes('savings')) return 'Investment';
  if (lowerDesc.includes('misc & foods')) return 'Food'; 
  return 'Miscellaneous';
};

interface RawRow {
  date: string;
  desc: string;
  cat: string;
  amount: number;
  budgetVal: number;
  id: string;
}

interface BudgetRow {
  category: string;
  amount: number;
  month: string; // e.g., "February 2026"
}

const App: React.FC = () => {

  // Raw Data State
  const [allData, setAllData] = useState<RawRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Separate Budget Data State
  const [budgetRows, setBudgetRows] = useState<BudgetRow[]>([]);
  const [salary, setSalary] = useState<number>(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Filter State - Default to actual current month
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
  );

  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const budgetScrollRef = useRef<HTMLDivElement>(null);

  // Force scroll to top on mount and handle restoration
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  // Scroll to top when view or filter changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentView, selectedMonth]);



  // Helper to parse date string to YYYY-MM formatted string for filtering
  const getMonthKey = (dateStr: string): string => {
    try {
      if (!dateStr) return 'Unknown';

      // Clean up the date string
      const cleanDate = dateStr.trim();
      let date = new Date(cleanDate);

      // Handle DD-MM-YYYY or DD/MM/YYYY fallback
      if (isNaN(date.getTime())) {
        const parts = cleanDate.split(/[-/]/);
        if (parts.length === 3) {
          // Check if it's DD-MM-YYYY (last part is 4 digit year)
          if (parts[2].length === 4) {
            // Reconstruct as YYYY-MM-DD for reliable parsing
            date = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
          }
        }
      }

      if (isNaN(date.getTime())) return 'Unknown';
      return date.toLocaleString('default', { month: 'long', year: 'numeric' });
    } catch (e) {
      return 'Unknown';
    }
  };

  const parseCSV = (text: string) => {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentValue = '';
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Handle escaped quotes ""
          currentValue += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        currentRow.push(currentValue.trim());
        currentValue = '';
      } else if ((char === '\n' || char === '\r') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') i++; // Handle CRLF
        currentRow.push(currentValue.trim());
        rows.push(currentRow);
        currentRow = [];
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    
    if (currentValue || currentRow.length > 0) {
      currentRow.push(currentValue.trim());
      rows.push(currentRow);
    }
    
    return rows;
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("Fetching from:", CSV_URL);
      const expenseRes = await fetch(`${CSV_URL}&t=${Date.now()}`);
      if (!expenseRes.ok) throw new Error(`HTTP error! status: ${expenseRes.status}`);
      
      const expenseText = await expenseRes.text();
      console.log("Raw CSV length:", expenseText.length);

      const expRows = parseCSV(expenseText);
      console.log("Parsed rows count:", expRows.length);
      
      if (expRows.length < 2) { 
        console.warn("No data rows found in CSV");
        setIsLoading(false);
        return;
      }

      const parsedRows: RawRow[] = [];
      const newBudgetRows: BudgetRow[] = [];
      let currentBudgetMonth = '';
      let lastValidDate = '';
      const currentYear = new Date().getFullYear();

      expRows.forEach((row, index) => {
        // Budget and Salary Parsing - Search across all columns as indices seem to shift
        row.forEach((cell) => {
          const val = cell?.trim();
          if (!val) return;

          // Budget Month Header (e.g., "April Budget", "Budget May 2026")
          if (val.toLowerCase().includes('budget')) {
            const monthPart = val.toLowerCase().replace('budget', '').trim();
            if (monthPart) {
              // Extract month and optional year
              const mMatch = monthPart.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i);
              const yMatch = monthPart.match(/\d{4}/);
              const extractedYear = yMatch ? yMatch[0] : currentYear.toString();
              
              if (mMatch) {
                const fullMonth = mMatch[0].charAt(0).toUpperCase() + mMatch[0].slice(1).toLowerCase();
                currentBudgetMonth = `${fullMonth} ${extractedYear}`;
              }
            }
          } 
          // Budget Category Line (e.g., "Groceries = 2000")
          else if (currentBudgetMonth && (val.includes('=') || val.includes(':'))) {
            const match = val.match(/^(.+?)\s*[:=]\s*([\d.]+k?)$/i);
            if (match) {
              const category = match[1].trim();
              let amountStr = match[2].toLowerCase();
              let amount = 0;
              if (amountStr.endsWith('k')) {
                amount = parseFloat(amountStr.replace('k', '')) * 1000;
              } else {
                amount = parseFloat(amountStr);
              }
              if (!isNaN(amount)) {
                newBudgetRows.push({
                  category,
                  amount,
                  month: currentBudgetMonth
                });
              }
            }
          }

          // Salary Parsing
          if (val.toLowerCase().includes('salary')) {
            const match = val.match(/salary\s*(?:=)?\s*(\d+(?:\.\d+)?)\s*(k?)/i);
            if (match) {
              let sVal = parseFloat(match[1]);
              if (match[2].toLowerCase() === 'k') sVal *= 1000;
              setSalary(sVal);
            }
          }
        });

        // Skip transaction parsing for header rows
        if (index < 2 || row.length < 2) return;

        // Try to find a date in Col A or Col B
        const dateStr = (row[1]?.trim() || row[0]?.trim());
        
        const normalizeDate = (ds: string) => {
          if (!ds || ds.toLowerCase().includes('date') || ds.toLowerCase().includes('total') || ds.includes('₹')) return null;

          const months: {[key: string]: string} = {
            'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04', 'may': '05', 'jun': '06',
            'jul': '07', 'aug': '08', 'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
          };
          
          const parts = ds.split(' ');
          if (parts.length >= 2) {
            const day = parts[0].padStart(2, '0').replace(/[^0-9]/g, '');
            if (!day) return null;
            const monthName = parts[1].toLowerCase().substring(0, 3); 
            const month = months[monthName] || '01';
            return `${currentYear}-${month}-${day.padStart(2, '0')}`;
          }

          if (ds.includes('-') || ds.includes('/')) {
             const parts = ds.split(/[-/]/);
             if (parts.length === 3) {
                // If it's already YYYY-MM-DD
                if (parts[0].length === 4) return ds;
                // Assume DD-MM-YYYY
                return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
             }
             if (parts.length === 2) {
                return `${currentYear}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
             }
             return ds; 
          }

          return null;
        };

        const normalizedDate = normalizeDate(dateStr);
        if (normalizedDate) {
          lastValidDate = normalizedDate;
        }

        const effectiveDate = normalizedDate || lastValidDate;
        if (!effectiveDate) return;

        // 1. SBI Expense (Cols 2 & 3)
        const sbiDesc = row[2]?.trim();
        const sbiAmntStr = row[3]?.replace(/[^0-9.]+/g, '');
        const sbiAmount = parseFloat(sbiAmntStr || '0');

        if (sbiDesc && sbiAmount > 0 && !sbiDesc.toLowerCase().includes('expenditure') && !sbiDesc.toLowerCase().includes('category')) {
          parsedRows.push({
            id: `sbi-${index}`,
            date: effectiveDate,
            desc: sbiDesc,
            cat: 'SBI Account',
            amount: sbiAmount,
            budgetVal: 0
          });
        }

        // 2. Wallet Expense (Cols 6 & 7)
        const walletDesc = row[6]?.trim();
        const walletAmntStr = row[7]?.replace(/[^0-9.]+/g, '');
        const walletAmount = parseFloat(walletAmntStr || '0');

        if (walletDesc && walletAmount > 0 && !walletDesc.toLowerCase().includes('expenditure')) {
          parsedRows.push({
            id: `wallet-${index}`,
            date: effectiveDate,
            desc: walletDesc,
            cat: 'Wallet',
            amount: walletAmount,
            budgetVal: 0
          });
        }
      });

      console.log("Final parsed transactions:", parsedRows.length);
      console.log("Final parsed budget rows:", newBudgetRows.length);
      setAllData(parsedRows);
      setBudgetRows(newBudgetRows);
      
      if (parsedRows.length > 0) {
        const monthsWithData = Array.from(new Set(parsedRows.map(r => getMonthKey(r.date))));
        const currentMonthKey = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
        
        if (!monthsWithData.includes(currentMonthKey)) {
          const latestDate = new Date(Math.max(...parsedRows.map(r => new Date(r.date).getTime())));
          const latestMonthKey = latestDate.toLocaleString('default', { month: 'long', year: 'numeric' });
          setSelectedMonth(latestMonthKey);
        }
      }

      setIsLoading(false);
    } catch (err: any) {
      console.error("Failed to fetch data:", err);
      setError(err.message || "Failed to load spreadsheet data. Please ensure the Google Sheet is public.");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Derived State based on selected filter
  const { expenses, budgets, userProfile } = useMemo(() => {
    // 1. Filter Rows
    let filteredRows = allData;
    if (selectedMonth) {
      filteredRows = allData.filter(r => getMonthKey(r.date) === selectedMonth);
    }

    // Category Normalization Map
    const NORM_MAP: { [key: string]: string } = {
      'grocery': 'groceries',
      'groceries': 'groceries',
      'grocery store': 'groceries',
      'supermarket': 'groceries',
      'market': 'groceries',
      'eating out': 'food',
      'restaurants': 'food',
      'restaurant': 'food',
      'dining': 'food',
      'transport': 'travel',
      'transportation': 'travel'
    };

    const normalizeCat = (cat: string) => {
      const low = cat.toLowerCase().trim();
      return NORM_MAP[low] || low;
    };

    // 2. Aggregate Data
    const parsedExpenses: Expense[] = [];
    const budgetMap = new Map<string, { total: number; spent: number }>();
    let totalSpent = 0;
    let totalBudget = 0;

    // Initialize budget map with budget data for the selected month only
    budgetRows
      .filter(bRow => bRow.month === selectedMonth)
      .forEach(bRow => {
        const normCat = normalizeCat(bRow.category);
        const existing = budgetMap.get(normCat) || { total: 0, spent: 0 };
        existing.total += bRow.amount;
        budgetMap.set(normCat, existing);
      });

    filteredRows.forEach((row) => {
      totalSpent += row.amount;

      parsedExpenses.push({
        id: row.id,
        company: row.desc, // Merchant/Item
        category: getCategory(row.desc), // Broad Category
        date: row.date,
        amount: row.amount,
        status: 'Approved',
        iconType: getIconType(row.desc)
      });

      // Track Spending against Budget
      const normCat = normalizeCat(getCategory(row.desc));
      const existing = budgetMap.get(normCat) || { total: 0, spent: 0 };
      existing.spent += row.amount;
      budgetMap.set(normCat, existing);
    });

    // 3. Form Budget Objects
    const newBudgets: Budget[] = [];
    budgetMap.forEach((data, categoryKey) => {
      if (data.total > 0) {
        totalBudget += data.total;
        const displayLabel = categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1);
        newBudgets.push({
          id: `bud-${categoryKey}`,
          name: displayLabel,
          total: data.total,
          spent: data.spent,
          dateLabel: selectedMonth || 'All Time'
        });
      }
    });

    newBudgets.sort((a, b) => {
      const isGroceryA = a.name.toLowerCase().includes('grocer');
      const isGroceryB = b.name.toLowerCase().includes('grocer');
      if (isGroceryA && !isGroceryB) return -1;
      if (!isGroceryA && isGroceryB) return 1;
      return 0;
    });

    const newProfile: UserProfile = {
      ...CURRENT_USER,
      requestedBalance: totalSpent,
      unrequestedBalance: Math.max(0, totalBudget - totalSpent)
    };

    return { expenses: parsedExpenses, budgets: newBudgets, userProfile: newProfile };

  }, [allData, budgetRows, selectedMonth]);


  // Modal State
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);

  const DashboardContent = () => {
    return (
      <div className="space-y-8 animate-fade-in pb-10">
        <AddBudgetModal
          isOpen={isAddBudgetOpen}
          onClose={() => setIsAddBudgetOpen(false)}
          categories={CATEGORIES}
        />

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl flex items-center gap-3 animate-shake">
            <span className="material-symbols-outlined">error</span>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Top Summary Stats Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {/* Main Card: Total Spent with Flip Effect */}
          <div 
            onClick={() => setIsCardFlipped(!isCardFlipped)}
            className="md:col-span-2 relative h-[320px] cursor-pointer perspective-1000 group"
          >
            <div className={`relative w-full h-full transition-all duration-500 preserve-3d ${isCardFlipped ? 'rotate-y-180' : ''}`}>
              {/* Front Side: Total Expenditure */}
              <div className="absolute inset-0 backface-hidden bg-[#2F2FE4] rounded-3xl p-8 text-white flex flex-col justify-between overflow-hidden shadow-xl shadow-slate-200/50">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-white/10 rounded-2xl">
                      <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
                    </div>
                    <span className="text-[10px] bg-white/10 px-3 py-1.5 rounded-full uppercase font-black tracking-widest">Expenditure</span>
                  </div>
                  <p className="text-blue-100 font-label-caps text-xs mb-1 uppercase tracking-widest opacity-80">Total Spent</p>
                  <h3 className="text-5xl font-h1 tracking-tighter">₹{userProfile.requestedBalance.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</h3>
                </div>
                <div className="mt-8 flex items-center gap-3 text-[10px] text-blue-100/60 font-bold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-sm">touch_app</span>
                  Tap to flip
                </div>
              </div>

              {/* Back Side: Money Left */}
              <div className="absolute inset-0 backface-hidden bg-[#1E1EAB] rounded-3xl p-8 text-white flex flex-col justify-between overflow-hidden rotate-y-180 shadow-xl shadow-slate-200/50">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-white/10 rounded-2xl">
                      <span className="material-symbols-outlined text-2xl">savings</span>
                    </div>
                    <span className="text-[10px] bg-white/10 px-3 py-1.5 rounded-full uppercase font-black tracking-widest">Savings</span>
                  </div>
                  <p className="text-blue-50 font-label-caps text-xs mb-1 uppercase tracking-widest opacity-80">Balance Remaining</p>
                  <h3 className="text-5xl font-h1 tracking-tighter">₹{Math.max(0, salary - userProfile.requestedBalance).toLocaleString('en-IN', { minimumFractionDigits: 0 })}</h3>
                </div>
                <div className="mt-8 flex flex-col gap-1">
                   <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest opacity-60">
                      <span>Salary</span>
                      <span>₹{salary.toLocaleString('en-IN')}</span>
                   </div>
                   <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all duration-1000" 
                        style={{ width: `${Math.min(100, (userProfile.requestedBalance / salary) * 100)}%` }}
                      ></div>
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Tracking Panel */}
          <div className="md:col-span-4 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col relative overflow-hidden group min-h-[320px]">
            <div className="flex justify-between items-center mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                <div>
                  <h4 className="font-h3 text-xl text-[#2F2FE4]">Budget Pulse</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-bold uppercase tracking-widest">Tracking {selectedMonth}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-slate-100/50 p-1 rounded-full border border-slate-200/50 mr-2">
                  <button 
                    onClick={() => {
                      if (budgetScrollRef.current) {
                        budgetScrollRef.current.scrollBy({ left: -400, behavior: 'smooth' });
                      }
                    }}
                    className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-blue-600 transition-all hover:bg-slate-50 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                  </button>
                  <button 
                    onClick={() => {
                      if (budgetScrollRef.current) {
                        budgetScrollRef.current.scrollBy({ left: 400, behavior: 'smooth' });
                      }
                    }}
                    className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-blue-600 transition-all hover:bg-slate-50 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                  </button>
                </div>
                <button 
                  onClick={() => setIsAddBudgetOpen(true)}
                  className="text-[#2F2FE4] hover:text-blue-800 font-bold text-xs flex items-center gap-2 transition-all group px-4 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-200 shadow-sm"
                >
                  <span className="material-symbols-outlined text-sm group-hover:rotate-90 transition-transform">settings</span>
                  Manage
                </button>
              </div>
            </div>
            
            <div className="flex-1 w-full relative">
              <div 
                ref={budgetScrollRef}
                className="flex gap-10 overflow-hidden pb-4 no-scrollbar snap-x h-full items-start scroll-smooth"
              >
                {budgets.length > 0 ? (
                  budgets.map(budget => (
                    <div className="snap-start" key={budget.id}>
                      <BudgetCard budget={budget} />
                    </div>
                  ))
                ) : (
                  <div className="w-full py-10 bg-slate-50/30 rounded-[2rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 gap-3">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                      <span className="material-symbols-outlined opacity-30 text-3xl">account_balance_wallet</span>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-600 tracking-tight">No Budgets Defined</p>
                      <p className="text-[11px] font-medium opacity-60">Sync with Google Sheets to load data</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>


        </div>

        {/* Recent Transactions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h3 className="font-h2 text-xl text-[#2F2FE4]">Activity Ledger</h3>
            </div>
            <button 
              onClick={() => setCurrentView('history')}
              className="text-slate-400 hover:text-[#2F2FE4] font-bold text-xs transition-all uppercase tracking-widest flex items-center gap-2"
            >
              All History
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-sm text-slate-400 font-medium animate-pulse">Syncing with Google Sheets...</p>
              </div>
            ) : expenses.length > 0 ? (
              <ExpensesTable expenses={expenses.slice(0, 15)} />
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-slate-300 gap-3">
                <span className="material-symbols-outlined text-5xl opacity-20">history_toggle_off</span>
                <p className="text-sm font-medium">No transactions found for this period</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };


  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body-md flex overflow-hidden">
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-80'}`}>
        {/* Top Navigation / Header */}
        <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-4 lg:px-8 py-4">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-slate-500 hover:text-slate-700"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center flex-1 max-w-md bg-slate-50 rounded-full px-4 py-2 border border-slate-100 relative group focus-within:border-blue-200">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2F2FE4] font-medium text-sm">₹</span>
            <input className="bg-transparent border-none focus:ring-0 text-sm w-full font-body-sm pl-6" placeholder="Search transactions..." type="text"/>
          </div>

          <div className="flex items-center gap-4 lg:gap-6 ml-auto">
            <div className="flex items-center gap-4 text-slate-500">
              <MonthPicker selectedMonth={selectedMonth} onChange={setSelectedMonth} />
              
              <button onClick={fetchData} disabled={isLoading} className="hover:text-primary transition-all disabled:opacity-50 flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                <span className={`material-symbols-outlined text-lg ${isLoading ? 'animate-spin' : ''}`}>refresh</span>
                <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Sync</span>
              </button>

              <span className="material-symbols-outlined hidden sm:block cursor-pointer hover:text-primary transition-all">notifications</span>
            </div>
            
            <div className="h-8 w-8 rounded-full overflow-hidden border-2 border-blue-100">
              <img alt="User profile" className="h-full w-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxJh1jxxOZy7u5oMHLHDHz-DNajnmJAZY0axFe8ZUR--f9hPoQ8w9IW9r6Fqx-OurFppoQwR2tSz-LBVgfRwG4C1MwEqu7blHVl5AwcYr_vcyV48Bj4QtLryj1yL2L_aLgfAimT-cA4o6jLesi2LKEQ9YEKNncE2tRYy0zp7nL5TqDx7JikNsBgowBFFMz5I1xa0kQ3aKwbeOX5W2kfipUJWY2uC6DG-Bbit6ka38ZqD3JIgv-pSt3IFvvx0E2nm9Qyj0txVVU5OI"/>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main ref={scrollRef} className="flex-1 overflow-y-auto p-4 lg:px-10 lg:py-8">
          <div className="max-w-[1600px] mx-auto space-y-8">
            {currentView === 'dashboard' ? (
              <DashboardContent />
            ) : currentView === 'reports' ? (
              <div className="animate-slide-in">
                <AnalyticsPage expenses={expenses} />
              </div>
            ) : currentView === 'history' ? (
              <div className="animate-slide-in space-y-6">
                <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                <h3 className="font-h2 text-xl text-[#2F2FE4]">Complete Activity Ledger</h3>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <ExpensesTable expenses={expenses} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 gap-4 py-20">
                <span className="material-symbols-outlined text-6xl opacity-20">construction</span>
                <p>History view under construction.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;