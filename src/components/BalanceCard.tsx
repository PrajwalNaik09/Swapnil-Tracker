import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, RefreshCcw } from 'lucide-react';
import { UserProfile } from '../types';
import { CATEGORIES } from '../constants';
import { DatePicker } from './DatePicker';
import { CategorySelect } from './CategorySelect';

interface BalanceCardProps {
  user: UserProfile;
  onRefresh?: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ user, onRefresh }) => {

  // Chat State
  const initialMessage = {
    role: 'assistant' as const,
    content: `Hi there! I can help you log new expenses`
  };
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([initialMessage]);

  // Expense Form State
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Today's date in YYYY-MM-DD format
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleResetChat = () => {
    setMessages([initialMessage]);
    setPrice('');
    setCategory('Food');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setIsLoading(false);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!price.trim() || isLoading) return;

    const userMessage = `Price: ${price}\nCategory: ${category}\nDescription: ${description}\nDate: ${date}`;

    setPrice('');
    setCategory('Food');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    const webhookUrl = 'https://n8n.apexflowai.in/webhook/mfd';

    try {
      // Use no-cors + text/plain to avoid CORS preflight (simple request)
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ text: userMessage }),
      });

      // With no-cors we get an opaque response — assume success if no exception thrown
      const successMsg = 'Expense logged! ✅ Your entry has been recorded.';
      setMessages(prev => [...prev, { role: 'assistant', content: successMsg }]);

      // Refresh dashboard data after logging
      if (onRefresh) {
        setTimeout(() => { onRefresh(); }, 1500);
      }

    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble reaching the server right now. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* AI Assistant Section */}
      <div className="flex flex-col bg-white rounded-2xl sm:rounded-[2rem] p-1 border border-gray-100 shadow-sm relative">
        <div className="px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between border-b border-gray-50 bg-white z-10">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shadow-md">
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-gray-900">FinAI Assistant</h3>
              <p className="text-[10px] sm:text-xs text-gray-400">Log your expenses</p>
            </div>
          </div>
          <button
            onClick={handleResetChat}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 hover:bg-gray-50 rounded-lg"
            title="Reset chat"
          >
            <RefreshCcw size={16} />
          </button>
        </div>

        <div
          ref={chatContainerRef}
          className="overflow-y-auto px-4 sm:px-6 py-3 sm:py-4 space-y-3 sm:space-y-4 no-scrollbar max-h-[320px] min-h-[200px]"
        >
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] w-fit ${msg.role === 'user' ? 'bg-gray-900 text-white rounded-2xl rounded-br-sm shadow-md' : 'bg-white border border-gray-100 text-gray-900 rounded-2xl rounded-bl-sm shadow-sm'} px-4 py-3`}>
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium">{msg.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1 shadow-sm h-10 sm:h-12">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white border-t border-gray-50 space-y-2 sm:space-y-3">
          {/* Price Input */}
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider w-16 sm:w-20">Price</label>
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">₹</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Enter amount"
                className="w-full bg-gray-50 border-none rounded-xl py-2 sm:py-2.5 pl-7 sm:pl-8 pr-3 sm:px-4 text-sm text-gray-900 focus:ring-2 focus:ring-gray-200 transition-all placeholder-gray-400 font-medium"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider w-16 sm:w-20">Category</label>
            <CategorySelect
              value={category}
              onChange={setCategory}
              categories={CATEGORIES}
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider w-16 sm:w-20">Details</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="flex-1 bg-gray-50 border-none rounded-xl py-2 sm:py-2.5 px-3 sm:px-4 text-sm text-gray-900 focus:ring-2 focus:ring-gray-200 transition-all placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider w-16 sm:w-20">Date</label>
            <DatePicker value={date} onChange={setDate} />
          </div>

          <button
            type="submit"
            disabled={!price.trim() || isLoading}
            className="w-full bg-gray-900 text-white rounded-xl py-2.5 sm:py-3 font-semibold text-xs sm:text-sm hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Send size={14} />
            Log Expense
          </button>
        </form>
      </div>
    </div>
  );
};