import React, { useState } from 'react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  onNavigate, 
  isOpen = false, 
  onClose,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const navItems = [
    { icon: 'dashboard', label: 'Dashboard', id: 'dashboard' },
    { icon: 'receipt_long', label: 'Transactions', id: 'history' },
    { icon: 'analytics', label: 'Reports', id: 'reports' },
  ];

  const handleNavigate = (view: string) => {
    onNavigate(view);
    onClose?.();
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full overflow-hidden">
      <div className={`px-6 py-8 flex justify-between items-center ${isCollapsed ? 'lg:px-4' : ''}`}>
        <div className={`transition-all duration-300 ${isCollapsed ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
          <h1 className="text-xl font-bold tracking-tight text-[#2F2FE4] whitespace-nowrap">My Finance</h1>
        </div>
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-[#2F2FE4] hover:bg-blue-50 transition-all border border-slate-100 active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">
            {isCollapsed ? 'menu_open' : 'menu'}
          </span>
        </button>
        <button
          onClick={onClose}
          className="lg:hidden text-slate-400 hover:text-slate-600 transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <nav className="flex-1 mt-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigate(item.id)}
                  title={isCollapsed ? item.label : ''}
                  className={`w-full text-left flex items-center gap-3 px-6 py-3.5 transition-all duration-300 ${
                    isCollapsed ? 'lg:px-0 lg:justify-center' : ''
                  } ${
                    isActive
                      ? 'text-[#2F2FE4] font-semibold bg-[#2F2FE4]/5 border-r-4 border-[#2F2FE4]'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span className={`material-symbols-outlined ${isActive ? 'fill-current' : ''}`}>{item.icon}</span>
                  <span className={`font-body-md whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'lg:opacity-0 lg:w-0 overflow-hidden' : 'opacity-100 w-auto'}`}>
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={`p-6 mt-auto border-t border-slate-50 transition-all duration-300 ${isCollapsed ? 'lg:p-4' : ''}`}>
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
                  source: 'sidebar',
                  timestamp: new Date().toISOString()
                })
              });
              if (response.ok) {
                setStatus('success');
                setTimeout(() => setStatus('idle'), 3000);
              } else {
                setStatus('error');
                setTimeout(() => setStatus('idle'), 3000);
              }
            } catch (error) {
              console.error('Error logging expense:', error);
              setStatus('error');
              setTimeout(() => setStatus('idle'), 3000);
            }
          }}
          className={`w-full py-3 rounded-2xl font-semibold flex items-center justify-center gap-2 active:scale-95 duration-150 shadow-lg transition-all ${
            isCollapsed ? 'lg:p-0 lg:h-12 lg:w-12 mx-auto' : ''
          } ${
            status === 'loading' ? 'bg-slate-400 cursor-not-allowed text-white shadow-none' :
            status === 'success' ? 'bg-emerald-500 text-white shadow-emerald-100' :
            status === 'error' ? 'bg-rose-500 text-white shadow-rose-100' :
            'bg-[#2F2FE4] text-white shadow-blue-200'
          }`}
        >
          <span className={`material-symbols-outlined ${status === 'loading' ? 'animate-spin' : ''}`}>
            {status === 'loading' ? 'sync' : 
             status === 'success' ? 'check_circle' : 
             status === 'error' ? 'error' : 'add'}
          </span>
          <span className={`transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'lg:hidden' : 'block'}`}>
            {status === 'loading' ? 'Logging...' : 
             status === 'success' ? 'Successful' : 
             status === 'error' ? 'Failed' : 'Log Expense'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`fixed h-screen left-0 top-0 border-r border-slate-100 bg-white z-50 flex-col hidden lg:flex transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-80'}`}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`fixed h-screen w-64 left-0 top-0 border-r border-slate-100 bg-white z-50 flex flex-col transform transition-transform duration-300 ease-out lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>
    </>
  );
};