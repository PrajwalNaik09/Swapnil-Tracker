import React, { useState, useRef, useEffect } from 'react';

interface CategorySelectProps {
    value: string;
    onChange: (category: string) => void;
    categories: string[];
}

export const CategorySelect: React.FC<CategorySelectProps> = ({ value, onChange, categories }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Map categories to icons
    const getIcon = (category: string) => {
        switch (category) {
            case 'Utilities': return <span className="material-symbols-outlined text-[20px] text-[#FF8A00]">bolt</span>;
            case 'Food': return <span className="material-symbols-outlined text-[20px] text-[#FF4B4B]">restaurant</span>;
            case 'Groceries': return <span className="material-symbols-outlined text-[20px] text-[#00D084]">shopping_cart</span>;
            case 'Travel': return <span className="material-symbols-outlined text-[20px] text-[#4B7DFF]">flight</span>;
            case 'Shopping': return <span className="material-symbols-outlined text-[20px] text-[#A855F7]">shopping_bag</span>;
            case 'Medical': return <span className="material-symbols-outlined text-[20px] text-[#EF4444]">medical_services</span>;
            case 'Investment': return <span className="material-symbols-outlined text-[20px] text-[#10B981]">savings</span>;
            case 'Miscellaneous': return <span className="material-symbols-outlined text-[20px] text-[#7E8492]">layers</span>;
            case 'All Categories': return <span className="material-symbols-outlined text-[20px] text-slate-400">filter_list</span>;
            default: return <span className="material-symbols-outlined text-[20px] text-slate-500">category</span>;
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative flex-1" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg py-2.5 px-4 flex items-center justify-between transition-all hover:border-slate-300 active:scale-[0.99]"
            >
                <div className="flex items-center gap-2.5">
                    {getIcon(value)}
                    <span className="text-sm font-semibold text-slate-900">{value}</span>
                </div>
                <span className={`material-symbols-outlined text-[16px] text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200 max-h-[350px] overflow-y-auto w-full min-w-[200px]">
                    {categories.map((cat) => {
                        const isSelected = cat === value;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                    onChange(cat);
                                    setIsOpen(false);
                                }}
                                className={`
                  w-full px-4 py-2.5 flex items-center justify-between text-sm transition-colors
                  ${isSelected ? 'bg-slate-50 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                `}
                            >
                                <div className="flex items-center gap-3">
                                    {getIcon(cat)}
                                    <span>{cat}</span>
                                </div>
                                {isSelected && <span className="material-symbols-outlined text-[16px] text-slate-900">check</span>}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
