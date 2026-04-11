import React from 'react';
import { Logo, Avatar } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';

interface TopBarProps { onMenuClick:()=>void; title?:string; }
export const TopBar: React.FC<TopBarProps> = ({ onMenuClick, title }) => {
  const user = useAuthStore(s=>s.user);
  return (
    <header className="h-16 bg-white border-b border-surface-100 shadow-nav flex items-center px-4 gap-4 sticky top-0 z-10">
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg text-surface-600 hover:bg-surface-100 transition-colors" aria-label="Menü">
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round"/></svg>
      </button>
      <div className="lg:hidden"><Logo size="sm"/></div>
      {title && <h1 className="hidden lg:block text-base font-display font-semibold text-surface-900 flex-1">{title}</h1>}
      <div className="flex-1 lg:flex-none"/>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-surface-500 hover:bg-surface-100 transition-colors">
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M10 2.5a6 6 0 016 6v3l1.5 2H2.5L4 11.5v-3a6 6 0 016-6z"/><path d="M8 15.5a2 2 0 004 0" strokeLinecap="round"/></svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"/>
        </button>
        {user && (
          <div className="flex items-center gap-2 pl-3 border-l border-surface-100">
            <Avatar name={user.fullName} size="sm"/>
            <span className="hidden sm:block text-xs font-display font-semibold text-surface-800">{user.fullName.split(' ')[0]}</span>
          </div>
        )}
      </div>
    </header>
  );
};
