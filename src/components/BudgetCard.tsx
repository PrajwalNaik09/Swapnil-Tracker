import React from 'react';
import { Budget } from '../types';

interface BudgetCardProps {
  budget: Budget;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ budget }) => {
  const percentage = Math.min((budget.spent / budget.total) * 100, 100);
  const remaining = Math.max(0, budget.total - budget.spent);
  const isOverBudget = budget.spent > budget.total;
  const isCritical = percentage > 85 && !isOverBudget;

  // SVG Configuration for circular progress
  const size = 110;
  const strokeWidth = 10;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Dynamic colors
  const statusColor = isOverBudget ? 'text-rose-500' : isCritical ? 'text-amber-500' : 'text-blue-600';
  const progressColor = isOverBudget ? '#f43f5e' : isCritical ? '#f59e0b' : '#2F2FE4';

  return (
    <div className="relative min-w-[400px] flex-shrink-0 snap-center group">
      {/* Card Body with Glassmorphism - Glow/Mesh removed */}
      <div className="relative bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-500 overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${isOverBudget ? 'bg-rose-500' : 'bg-blue-600'}`}></div>
              <h4 className="font-bold text-xl text-slate-900 tracking-tight">{budget.name}</h4>
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
              {budget.dateLabel}
            </p>
          </div>
          
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isOverBudget ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-blue-50 border-blue-100 text-[#2F2FE4]'}`}>
            <span className="material-symbols-outlined text-2xl">
              {isOverBudget ? 'warning' : 'receipt_long'}
            </span>
          </div>
        </div>

        {/* Visualization Area */}
        <div className="flex items-center gap-6 relative z-10">
          {/* Circular Progress Container */}
          <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
            <svg className="w-full h-full transform -rotate-90 relative z-10">
              {/* Background Circle */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="#f8fafc" // slate-50
                strokeWidth={strokeWidth}
              />
              {/* Progress Circle - Glow removed */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={progressColor}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ 
                  transition: 'stroke-dashoffset 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
              />
            </svg>
            
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
               <span className="font-bold text-lg text-slate-900">{percentage.toFixed(0)}%</span>
               <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Spent</span>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex justify-between items-end mb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Limit</span>
                <span className="text-sm font-black text-slate-900">₹{budget.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Currently Spent</span>
                <span className={`text-sm font-black ${statusColor}`}>₹{budget.spent.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Status Indicator Chip */}
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-all ${
              isOverBudget 
                ? 'bg-rose-50 border-rose-100 text-rose-600' 
                : isCritical 
                  ? 'bg-amber-50 border-amber-100 text-amber-600'
                  : 'bg-blue-50 border-blue-100 text-blue-600'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isOverBudget ? 'bg-rose-500' : isCritical ? 'bg-amber-500' : 'bg-blue-600'}`}></span>
              {isOverBudget ? `₹${(budget.spent - budget.total).toLocaleString('en-IN')} Over` : `₹${remaining.toLocaleString('en-IN')} Remaining`}
            </div>
          </div>
        </div>

        {/* Bottom Decoration removed */}
      </div>
    </div>
  );
};
