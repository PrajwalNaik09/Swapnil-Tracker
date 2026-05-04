import React, { useState, useEffect, useRef } from 'react';

interface MonthPickerProps {
    selectedMonth: string;
    onChange: (month: string) => void;
}

export const MonthPicker: React.FC<MonthPickerProps> = ({ selectedMonth, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewYear, setViewYear] = useState<number>(new Date().getFullYear());
    const pickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Parse the incoming string "January 2026" to set initial view year
        if (selectedMonth) {
            const parts = selectedMonth.split(' ');
            if (parts.length === 2) {
                const y = parseInt(parts[1]);
                if (!isNaN(y)) setViewYear(y);
            }
        }
    }, [selectedMonth]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const months = [
        'January', 'February', 'March', 'April',
        'May', 'June', 'July', 'August',
        'September', 'October', 'November', 'December'
    ];

    const handleMonthSelect = (month: string) => {
        onChange(`${month} ${viewYear}`);
        setIsOpen(false);
    };

    const changeYear = (delta: number) => {
        setViewYear(prev => prev + delta);
    };

    return (
        <div className="relative" ref={pickerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 sm:gap-2 bg-white border border-slate-200 rounded-xl sm:rounded-2xl px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-slate-300 hover:shadow-md transition-all active:scale-95"
            >
                <span className="material-symbols-outlined text-[16px] text-slate-500">calendar_today</span>
                <span className="hidden sm:inline">{selectedMonth}</span>
                <span className="sm:hidden">{selectedMonth.split(' ')[0].slice(0, 3)} '{selectedMonth.split(' ')[1]?.slice(2)}</span>
                <span className="text-[10px] text-slate-400">▼</span>
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-100 p-4 sm:p-5 z-50 animate-fade-in">
                    {/* Year Header */}
                    <div className="flex items-center justify-between mb-4">
                        <button
                            onClick={() => changeYear(-1)}
                            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-colors"
                        >
                            <span className="material-symbols-outlined text-xl">chevron_left</span>
                        </button>
                        <span className="text-lg font-bold text-slate-900">{viewYear}</span>
                        <button
                            onClick={() => changeYear(1)}
                            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-colors"
                        >
                            <span className="material-symbols-outlined text-xl">chevron_right</span>
                        </button>
                    </div>

                    {/* Month Grid */}
                    <div className="grid grid-cols-3 gap-2">
                        {months.map((month) => {
                            const isSelected = selectedMonth === `${month} ${viewYear}`;
                            return (
                                <button
                                    key={month}
                                    onClick={() => handleMonthSelect(month)}
                                    className={`
                    py-2 rounded-xl text-sm font-medium transition-all
                    ${isSelected
                                            ? 'bg-primary text-white shadow-lg shadow-blue-200 scale-105'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                                >
                                    {month.slice(0, 3)}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

