// ============================================================
// src/components/molecules/index.tsx — RoleBadge, StatusChip, OccupancyBar, StatCard, SearchFilter, ProtectedRoute
// ============================================================
import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { cn, occupancy, tagColor } from '@/lib/utils';
import { Button, Input, Spinner } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import type { ClubRoleType, GlobalRole, EventStatus, Event } from '@/types';

// ─── ROLE BADGE ───────────────────────────────────────────
type RV = ClubRoleType | NonNullable<GlobalRole>;
const RC: Record<RV,{label:string;cls:string;dot:string}> = {
  PRESIDENT:      { label:'Başkan',        cls:'bg-brand-50 text-brand-700 border border-brand-200',     dot:'bg-brand-500' },
  VICE_PRESIDENT: { label:'Başkan Yrd.',   cls:'bg-purple-50 text-purple-700 border border-purple-200',  dot:'bg-purple-500' },
  MEMBER:         { label:'Üye',           cls:'bg-emerald-50 text-emerald-700 border border-emerald-200', dot:'bg-emerald-500' },
  PENDING:        { label:'Beklemede',     cls:'bg-amber-50 text-amber-700 border border-amber-200',      dot:'bg-amber-500' },
  SUPER_ADMIN:    { label:'Süper Admin',   cls:'bg-slate-900 text-white border border-slate-700',         dot:'bg-white' },
  SKS_MANAGER:    { label:'SKS Yöneticisi', cls:'bg-rose-50 text-rose-700 border border-rose-200',       dot:'bg-rose-500' },
};
export const RoleBadge = ({ role, size='md', className }: { role:RV; size?:'sm'|'md'; className?:string }) => {
  const c = RC[role];
  return (
    <span className={cn('inline-flex items-center rounded-full font-display font-medium', size==='sm'?'text-xs px-2 py-0.5 gap-1':'text-xs px-2.5 py-1 gap-1.5', c.cls, className)}>
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', c.dot)}/>{c.label}
    </span>
  );
};

// ─── STATUS CHIP ──────────────────────────────────────────
const SC: Record<EventStatus,{label:string;cls:string;icon:string}> = {
  PUBLISHED: { label:'Yayında',      cls:'bg-emerald-50 text-emerald-700 border border-emerald-200', icon:'●' },
  DRAFT:     { label:'Taslak',       cls:'bg-surface-100 text-surface-500 border border-surface-200', icon:'○' },
  CANCELLED: { label:'İptal',        cls:'bg-red-50 text-red-600 border border-red-200',              icon:'✕' },
  COMPLETED: { label:'Tamamlandı',   cls:'bg-brand-50 text-brand-700 border border-brand-200',        icon:'✓' },
};
export const StatusChip = ({ status, size='md', className }: { status:EventStatus; size?:'sm'|'md'; className?:string }) => {
  const c = SC[status];
  return (
    <span className={cn('inline-flex items-center rounded-full font-display font-medium', size==='sm'?'text-xs px-2 py-0.5 gap-1':'text-xs px-2.5 py-1 gap-1.5', c.cls, className)}>
      <span className="text-[10px] leading-none">{c.icon}</span>{c.label}
    </span>
  );
};

// ─── OCCUPANCY BAR ────────────────────────────────────────
export const OccupancyBar = ({ current, capacity, showLabel=true, className }: { current:number; capacity:number; showLabel?:boolean; className?:string }) => {
  const pct = occupancy(current, capacity);
  const isFull = pct >= 100, isHigh = pct >= 80;
  const bar = isFull ? 'bg-red-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-500';
  const txt = isFull ? 'text-red-600' : isHigh ? 'text-amber-600' : 'text-emerald-600';
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-surface-500">Kontenjan</span>
          <span className={cn('font-display font-semibold', txt)}>{isFull ? 'Dolu' : `${current} / ${capacity}`}</span>
        </div>
      )}
      <div className="h-1.5 w-full bg-surface-100 rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all duration-500', bar)} style={{ width:`${Math.min(pct,100)}%` }}/>
      </div>
    </div>
  );
};

// ─── STAT CARD ────────────────────────────────────────────
const COLOR_MAP = {
  brand:   { bg:'bg-brand-50',   icon:'text-brand-600',   ring:'ring-brand-100' },
  emerald: { bg:'bg-emerald-50', icon:'text-emerald-600', ring:'ring-emerald-100' },
  amber:   { bg:'bg-amber-50',   icon:'text-amber-600',   ring:'ring-amber-100' },
  purple:  { bg:'bg-purple-50',  icon:'text-purple-600',  ring:'ring-purple-100' },
  rose:    { bg:'bg-rose-50',    icon:'text-rose-600',    ring:'ring-rose-100' },
};
interface StatCardProps { label:string; value:string|number; icon:React.ReactNode; trend?:string; trendUp?:boolean; color?:keyof typeof COLOR_MAP; className?:string; }
export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, trendUp, color='brand', className }) => {
  const c = COLOR_MAP[color];
  return (
    <div className={cn('bg-white rounded-2xl p-5 shadow-card border border-surface-100 hover:shadow-card-hover transition-shadow', className)}>
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center ring-4', c.bg, c.icon, c.ring)}>{icon}</div>
        {trend && <span className={cn('text-xs font-display font-medium px-2 py-0.5 rounded-full', trendUp?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600')}>{trendUp?'↑':'↓'} {trend}</span>}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-display font-bold text-surface-900">{value}</p>
        <p className="text-sm text-surface-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
};

// ─── SEARCH FILTER ────────────────────────────────────────
interface FilterOpt { value:string; label:string; }
interface SearchFilterProps { value:string; onChange:(v:string)=>void; placeholder?:string; filters?:FilterOpt[]; activeFilter?:string; onFilterChange?:(v:string)=>void; className?:string; }
export const SearchFilter: React.FC<SearchFilterProps> = ({ value, onChange, placeholder='Ara...', filters, activeFilter, onFilterChange, className }) => (
  <div className={cn('flex flex-col sm:flex-row gap-3', className)}>
    <div className="flex-1">
      <Input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        leftIcon={<svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10.5 10.5L14 14" strokeLinecap="round"/></svg>}/>
    </div>
    {filters && (
      <div className="flex items-center gap-2 flex-wrap">
        {filters.map(f=>(
          <Button key={f.value} variant={activeFilter===f.value?'primary':'secondary'} size="sm" onClick={()=>onFilterChange?.(f.value)}>{f.label}</Button>
        ))}
      </div>
    )}
  </div>
);

// ─── EVENT MINI CARD (Profil için) ─────────────────────────
export const EventMiniCard = ({ event }: { event: Event }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-50 border border-surface-100 hover:border-brand-200 transition-colors">
    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-brand-50 flex flex-col items-center justify-center">
      <span className="text-xs font-display font-bold text-brand-700 leading-none">
        {new Date(event.startTime).getDate()}
      </span>
      <span className="text-[10px] text-brand-500 font-body uppercase">
        {new Date(event.startTime).toLocaleString('tr-TR',{month:'short'})}
      </span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-display font-semibold text-surface-900 truncate">{event.title}</p>
      <p className="text-xs text-surface-500 mt-0.5">{event.clubName}</p>
      <div className="flex items-center gap-2 mt-1">
        <StatusChip status={event.status} size="sm"/>
        {event.tags.slice(0,2).map(t=>(
          <span key={t} className={cn('text-xs px-1.5 py-0.5 rounded-full', tagColor(t))}>{t}</span>
        ))}
      </div>
    </div>
  </div>
);

// ─── PROTECTED ROUTE ──────────────────────────────────────
export const ProtectedRoute = ({ children }: { children:React.ReactNode }) => {
  const isAuthenticated = useAuthStore(s=>s.isAuthenticated);
  const isLoading = useAuthStore(s=>s.isLoading);
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg"/>
        <p className="text-sm text-surface-500">Yükleniyor...</p>
      </div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace/>;
  return <>{children}</>;
};

// ─── MODAL ────────────────────────────────────────────────
interface ModalProps { open:boolean; onClose:()=>void; title:string; children:React.ReactNode; maxWidth?:string; }
export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, maxWidth='max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}/>
      <div className={cn('relative bg-white rounded-2xl shadow-2xl w-full animate-scale-in', maxWidth)}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h3 className="text-base font-display font-semibold text-surface-900">{title}</h3>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-700 p-1 rounded-lg hover:bg-surface-100 transition-colors">
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

// ─── TAG LIST ─────────────────────────────────────────────
export const TagList = ({ tags, max=5 }: { tags:string[]; max?:number }) => (
  <div className="flex flex-wrap gap-1.5">
    {tags.slice(0,max).map(t=>(
      <span key={t} className={cn('text-xs px-2 py-0.5 rounded-full font-body', tagColor(t))}>{t}</span>
    ))}
    {tags.length>max && <span className="text-xs px-2 py-0.5 rounded-full bg-surface-100 text-surface-500">+{tags.length-max}</span>}
  </div>
);
