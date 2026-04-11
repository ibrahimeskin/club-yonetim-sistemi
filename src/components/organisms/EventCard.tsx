// ============================================================
// src/components/organisms/EventCard.tsx — Rapor Bölüm 8.1
// RBAC: PRESIDENT→Yönet, MEMBER→Katıl, else→bilgi mesajı
// ============================================================
import React, { useState } from 'react';
import { StatusChip, OccupancyBar, TagList } from '@/components/molecules';
import { Button } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { cn, formatDateShort, formatTime } from '@/lib/utils';
import type { Event } from '@/types';

const CalIcon = () => <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="2.5" width="14" height="12" rx="2"/><path d="M1 6.5h14M5 1v3M11 1v3" strokeLinecap="round"/></svg>;
const PinIcon = () => <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 1.5a4.5 4.5 0 014.5 4.5c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 018 1.5z"/><circle cx="8" cy="6" r="1.5"/></svg>;
const GearIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="8" cy="8" r="2.5"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06" strokeLinecap="round"/></svg>;

interface EventCardProps { event:Event; onAttend?:(id:string)=>Promise<void>; onManage?:(id:string)=>void; className?:string; }

export const EventCard = React.memo(({ event, onAttend, onManage, className }: EventCardProps) => {
  const [loading, setLoading] = useState(false);
  const [attended, setAttended] = useState(false);

  const isAuthenticated = useAuthStore(s=>s.isAuthenticated);
  const isPresident     = useAuthStore(s=>s.hasClubRole(event.clubId,'PRESIDENT'));
  const isMember        = useAuthStore(s=>s.hasClubRole(event.clubId,'MEMBER'));
  const isGlobal        = useAuthStore(s=>s.globalRole !== null);

  const isFull = event.currentAttendees >= event.capacity;
  const isPublished = event.status === 'PUBLISHED';
  const canManage = isPresident || isGlobal;

  const handleAttend = async () => {
    if (!onAttend) return;
    setLoading(true);
    try { await onAttend(event.id); setAttended(true); }
    finally { setLoading(false); }
  };

  return (
    <article className={cn('bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden flex flex-col hover:shadow-card-hover transition-all duration-200', className)}>
      <div className="h-1 w-full bg-gradient-to-r from-brand-500 to-brand-400"/>
      <div className="p-5 flex flex-col gap-3.5 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-surface-400 font-body mb-1 truncate">{event.clubName}</p>
            <h3 className="font-display font-semibold text-surface-900 text-sm leading-snug line-clamp-2">{event.title}</h3>
          </div>
          <StatusChip status={event.status} size="sm"/>
        </div>

        {/* Açıklama */}
        <p className="text-xs text-surface-500 line-clamp-2 leading-relaxed">{event.description}</p>

        {/* Meta */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs text-surface-500">
            <CalIcon/><span>{formatDateShort(event.startTime)} · {formatTime(event.startTime)}–{formatTime(event.endTime)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-surface-500">
            <PinIcon/><span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Kontenjan */}
        {isPublished && <OccupancyBar current={event.currentAttendees} capacity={event.capacity} showLabel={false}/>}

        {/* Etiketler */}
        <TagList tags={event.tags} max={3}/>

        <div className="flex-1"/>

        {/* CTA — RBAC */}
        {isAuthenticated && isPublished && (
          <div className="pt-3 border-t border-surface-100">
            {canManage ? (
              <Button variant="outline" size="sm" fullWidth leftIcon={<GearIcon/>} onClick={()=>onManage?.(event.id)}>Etkinliği Yönet</Button>
            ) : attended ? (
              <div className="text-center text-xs text-emerald-600 font-display font-medium py-1">✓ Kaydoldunuz</div>
            ) : isMember ? (
              <Button variant="primary" size="sm" fullWidth loading={loading} disabled={isFull} onClick={handleAttend}>
                {isFull ? 'Kontenjan Dolu' : 'Katıl'}
              </Button>
            ) : (
              <p className="text-xs text-surface-400 text-center">Katılmak için kulübe üye olun</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
});
EventCard.displayName = 'EventCard';
