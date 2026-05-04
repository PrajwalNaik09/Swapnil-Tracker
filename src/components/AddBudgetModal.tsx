import React, { useState, useRef, useEffect } from 'react';
import { X, DollarSign, Send } from 'lucide-react';
import { CategorySelect } from './CategorySelect';

interface AddBudgetModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: string[];
}

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({
    isOpen,
    onClose,
    categories
}) => {
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState(categories[0] || 'Food');
    const [isLoading, setIsLoading] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setPrice('');
            setCategory(categories[0] || 'Food');
        }
    }, [isOpen, categories]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!price || !category) return;

        setIsLoading(true);

        const webhookUrl = 'https://n8n.prajwalrnaik.online/webhook/bud';
        const payload = {
            category: category,
            amount: parseFloat(price)
        };

        try {
            // First attempt with JSON
            await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            // Success
            onClose();
        } catch (error) {
            console.error("Failed to send budget to webhook:", error);
            // Try no-cors as fallback just in case
            try {
                await fetch(webhookUrl, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify(payload)
                });
                onClose();
            } catch (fbError) {
                console.error("Fallback failed too", fbError);
                // Close anyway for better UX
                onClose();
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                ref={modalRef}
                className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 scale-100 animate-in zoom-in-95 duration-200"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Add Budget</h3>
                        <p className="text-sm text-gray-400 mt-0.5">Set a spending limit for a category</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Price Input */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Budget Amount</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <span className="text-gray-400 font-semibold">₹</span>
                            </div>
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="2000"
                                className="w-full bg-gray-50 border-none rounded-xl py-3.5 pl-9 pr-4 text-gray-900 font-bold text-lg focus:ring-2 focus:ring-gray-200 transition-all placeholder-gray-300"
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* Category Selection */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Category</label>
                        <CategorySelect
                            value={category}
                            onChange={setCategory}
                            categories={categories}
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={!price || isLoading}
                        className="w-full bg-gray-900 text-white rounded-xl py-3.5 font-bold text-sm tracking-wide hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-gray-200 hover:shadow-xl hover:shadow-gray-300 active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-75" />
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-150" />
                            </div>
                        ) : (
                            <>
                                <span>Set Budget</span>
                                <Send size={16} />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
