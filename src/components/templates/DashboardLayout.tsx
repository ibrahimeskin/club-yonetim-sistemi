import React, { useState } from 'react';
import { Sidebar } from '@/components/organisms/Sidebar';
import { TopBar } from '@/components/organisms/TopBar';

export const DashboardLayout = ({ children, title }: { children:React.ReactNode; title?:string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">
      <Sidebar open={open} onClose={()=>setOpen(false)}/>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onMenuClick={()=>setOpen(true)} title={title}/>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
};
