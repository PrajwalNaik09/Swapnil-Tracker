import React, { useState, useEffect, useRef } from 'react';

interface DatePickerProps {
    value: string;
    onChange: (date: string) => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    // View state (which month/year we are looking at)
    const [viewDate, setViewDate] = useState(new Date());
    const pickerRef = useRef<HTMLDivElement>(null);

    // Initialize view date from value prop
    useEffect(() => {
        if (value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
                setViewDate(date);
            }
        }
    }, [value, isOpen]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Calendar Logic
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const currentYear = viewDate.getFullYear();
    const currentMonth = viewDate.getMonth();

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const changeMonth = (delta: number) => {
        const newDate = new Date(viewDate);
        newDate.setMonth(newDate.getMonth() + delta);
        setViewDate(newDate);
    };

    const handleDateSelect = (day: number) => {
        // Construct YYYY-MM-DD string using local time
        const selected = new Date(currentYear, currentMonth, day);
        // Adjust for timezone offset to ensure YYYY-MM-DD matches the selected local date
        const offset = selected.getTimezoneOffset();
        const correctedDate = new Date(selected.getTime() - (offset * 60 * 1000));
        const dateString = correctedDate.toISOString().split('T')[0];

        onChange(dateString);
        setIsOpen(false);
    };

    const handleSetToday = () => {
        const today = new Date();
        const offset = today.getTimezoneOffset();
        const correctedDate = new Date(today.getTime() - (offset * 60 * 1000));
        onChange(correctedDate.toISOString().split('T')[0]);
        setViewDate(today);
        setIsOpen(false);
    };

    const handleClear = () => {
        onChange('');
        setIsOpen(false);
    };

    // Format display value
    const displayValue = value ? new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).split('/').join('-') : 'Select Date'; // 07-01-2026 format

    return (
        <div className="relative flex-1" ref={pickerRef}>
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white border-2 border-slate-200 rounded-xl py-2.5 px-4 flex items-center justify-between cursor-pointer hover:border-slate-300 transition-all group"
            >
                <span className={`text-sm font-semibold ${value ? 'text-slate-900' : 'text-slate-400'}`}>
                    {displayValue}
                </span>
                <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:text-slate-600 transition-colors">calendar_today</span>
            </div>

            {isOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-72 bg-white rounded-3xl shadow-xl border border-slate-100 p-5 z-50 animate-in fade-in zoom-in-95 duration-200">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-bold text-slate-900">
                            {monthNames[currentMonth]}, {currentYear}
                        </span>
                        <div className="flex items-center gap-1">
                            <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                                <span className="material-symbols-outlined text-xl">chevron_left</span>
                            </button>
                            <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                                <span className="material-symbols-outlined text-xl">chevron_right</span>
                            </button>
                        </div>
                    </div>

                    {/* Days Header */}
                    <div className="grid grid-cols-7 mb-2">
                        {daysOfWeek.map(day => (
                            <div key={day} className="text-center text-xs font-semibold text-slate-400 py-1">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1 mb-4">
                        {/* Empty cells for padding */}
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`empty-${i}`} />
                        ))}

                        {/* Days */}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const isSelected = value && new Date(value).getDate() === day &&
                                new Date(value).getMonth() === currentMonth &&
                                new Date(value).getFullYear() === currentYear;
                            const isToday = new Date().getDate() === day &&
                                new Date().getMonth() === currentMonth &&
                                new Date().getFullYear() === currentYear;

                            return (
                                <button
                                    key={day}
                                    onClick={() => handleDateSelect(day)}
                                    className={`
                    w-8 h-8 rounded-lg text-sm font-semibold flex items-center justify-center transition-all
                    ${isSelected
                                            ? 'bg-primary text-white shadow-lg shadow-blue-200 scale-110'
                                            : isToday
                                                ? 'text-primary bg-blue-50'
                                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                        <button onClick={handleClear} className="text-xs font-semibold text-red-500 hover:text-red-600">
                            Clear
                        </button>
                        <button onClick={handleSetToday} className="text-xs font-semibold text-primary hover:text-blue-700">
                            Today
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
