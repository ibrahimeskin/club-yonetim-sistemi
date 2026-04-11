// ============================================================
// src/components/organisms/Sidebar.tsx — v3
// ============================================================
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Logo, Avatar } from '@/components/atoms';
import { RoleBadge } from '@/components/molecules';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const HomeIcon    = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 9.5L10 3l7 6.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 8v8a1 1 0 001 1h3v-4h2v4h3a1 1 0 001-1V8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const CalIcon     = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="4" width="16" height="14" rx="2"/><path d="M2 8h16M7 2v3M13 2v3" strokeLinecap="round"/></svg>;
const ClubIcon    = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="7" cy="7" r="3.5"/><circle cx="13" cy="7" r="3.5"/><path d="M3.5 17c0-3 2-4.5 4.5-4.5h4c2.5 0 4.5 1.5 4.5 4.5" strokeLinecap="round"/></svg>;
const ProfileIcon = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="7" r="3.5"/><path d="M3 18c0-3.5 3-5.5 7-5.5s7 2 7 5.5" strokeLinecap="round"/></svg>;
const QrIcon      = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><path d="M11 11h2M14 11h5M11 14v2M11 17h2M14 14h2M17 14v5" strokeLinecap="round"/></svg>;
const ChartIcon   = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 14l5-5 4 3 5-7" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 18h16" strokeLinecap="round"/></svg>;
const AdminIcon   = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="8" r="3"/><path d="M4 17c0-3 2.7-5 6-5s6 2 6 5" strokeLinecap="round"/><path d="M15 4l1.5 1.5L15 7M17 5.5h-3" strokeLinecap="round"/></svg>;
const LogoutIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M10 3h3a1 1 0 011 1v8a1 1 0 01-1 1h-3" strokeLinecap="round"/><path d="M7 11l4-3.5L7 4M11 7.5H3" strokeLinecap="round" strokeLinejoin="round"/></svg>;

interface SidebarProps { open: boolean; onClose: () => void; }

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const user           = useAuthStore(s => s.user);
  const globalRole     = useAuthStore(s => s.globalRole);
  const clubRoles      = useAuthStore(s => s.clubRoles);
  const logout         = useAuthStore(s => s.logout);
  const isAnyPresident = useAuthStore(s => s.isAnyPresident());
  const isGlobal       = globalRole !== null;
  const isSuperAdmin   = globalRole === 'SUPER_ADMIN';
  const primaryRole    = globalRole ?? clubRoles[0]?.role ?? null;

  const NavItem = ({ to, label, icon }: { to:string; label:string; icon:React.ReactNode }) => (
    <NavLink to={to} onClick={onClose}
      className={({ isActive }) => cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-display font-medium transition-all',
        isActive ? 'bg-brand-50 text-brand-700 shadow-sm' : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
      )}>
      {icon}{label}
    </NavLink>
  );

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-20 lg:hidden" onClick={onClose}/>}
      <aside className={cn(
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-surface-100 z-30 flex flex-col',
        'transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="p-5 border-b border-surface-100"><Logo size="md"/></div>

        <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
          <NavItem to="/dashboard" label="Ana Sayfa"   icon={<HomeIcon/>}/>
          <NavItem to="/events"    label="Etkinlikler" icon={<CalIcon/>}/>
          <NavItem to="/clubs"     label="Kulüpler"    icon={<ClubIcon/>}/>
          <NavItem to="/profile"   label="Profilim"    icon={<ProfileIcon/>}/>

          {(isAnyPresident || isGlobal) && (
            <>
              <div className="mt-4 mb-1 px-3">
                <p className="text-[10px] font-display font-semibold text-surface-400 uppercase tracking-wider">Başkan Araçları</p>
              </div>
              <NavItem to="/attendance" label="Yoklama Al" icon={<QrIcon/>}/>
            </>
          )}

          {isGlobal && (
            <>
              <div className="mt-4 mb-1 px-3">
                <p className="text-[10px] font-display font-semibold text-surface-400 uppercase tracking-wider">Yönetici</p>
              </div>
              <NavItem to="/reports" label="Raporlar" icon={<ChartIcon/>}/>
              {isSuperAdmin && <NavItem to="/admin" label="Admin Paneli" icon={<AdminIcon/>}/>}
            </>
          )}
        </nav>

        {user && (
          <div className="p-4 border-t border-surface-100">
            <div className="flex items-center gap-3 mb-3">
              <Avatar name={user.fullName} size="md"/>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-semibold text-surface-900 truncate">{user.fullName}</p>
                <p className="text-xs text-surface-500 truncate">{user.studentNumber}</p>
              </div>
            </div>
            {primaryRole && <div className="mb-3"><RoleBadge role={primaryRole} size="sm"/></div>}
            <button onClick={() => { logout(); onClose(); }}
              className="flex items-center gap-2 text-xs text-surface-500 hover:text-red-600 transition-colors">
              <LogoutIcon/>Çıkış Yap
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
