// ============================================================
// src/components/pages/ReportsPage.tsx
// PDF Bölüm 5.5 RBAC — SKS_MANAGER ve SUPER_ADMIN erişimi
// "Kulüp Raporunu Gör" use case
// ============================================================
import React, { useState } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { Button, EmptyState } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { MOCK_CLUBS, MOCK_EVENTS, MOCK_MEMBERSHIPS } from '@/lib/mockData';
import { cn, formatDateShort } from '@/lib/utils';

// Basit çubuk grafik — harici kütüphane gerektirmez
const BarChart = ({ data, color='bg-brand-500' }: { data:{label:string;value:number;max?:number}[]; color?:string }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex flex-col gap-2">
      {data.map((d, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-surface-500 w-28 shrink-0 truncate text-right">{d.label}</span>
          <div className="flex-1 bg-surface-100 rounded-full h-5 overflow-hidden">
            <div className={cn('h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2', color)}
              style={{ width:`${(d.value/max)*100}%`, minWidth: d.value > 0 ? '28px' : 0 }}>
              <span className="text-[10px] font-bold text-white leading-none">{d.value}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Halka (donut) temsili
const DonutRing = ({ value, total, color, label }: { value:number; total:number; color:string; label:string }) => {
  const pct = total === 0 ? 0 : Math.round((value/total)*100);
  const r = 30, circ = 2*Math.PI*r;
  const dash = (pct/100)*circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-border-tertiary)" strokeWidth="8"/>
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 40 40)"/>
        <text x="40" y="44" textAnchor="middle" fontSize="14" fontWeight="600" fill="currentColor">{pct}%</text>
      </svg>
      <p className="text-xs text-surface-500 text-center">{label}</p>
      <p className="text-xs font-display font-semibold text-surface-800">{value}/{total}</p>
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const [selectedClub, setSelectedClub] = useState<string>('all');
  const isGlobal = useAuthStore(s => s.globalRole !== null);
  const isSKS    = useAuthStore(s => s.hasGlobalRole('SKS_MANAGER'));
  const isAdmin  = useAuthStore(s => s.hasGlobalRole('SUPER_ADMIN'));

  if (!isGlobal) {
    return (
      <DashboardLayout title="Raporlar">
        <EmptyState icon="🔒" title="Bu sayfaya erişim yetkiniz yok" desc="Raporları görmek için SKS Yöneticisi veya Süper Admin olmanız gerekmektedir."/>
      </DashboardLayout>
    );
  }

  // Veri hesaplamaları
  const clubs    = MOCK_CLUBS;
  const events   = selectedClub === 'all' ? MOCK_EVENTS : MOCK_EVENTS.filter(e => e.clubId === selectedClub);
  const members  = selectedClub === 'all' ? MOCK_MEMBERSHIPS : MOCK_MEMBERSHIPS.filter(m => m.clubId === selectedClub);

  const publishedEvents  = events.filter(e => e.status === 'PUBLISHED');
  const draftEvents      = events.filter(e => e.status === 'DRAFT');
  const cancelledEvents  = events.filter(e => e.status === 'CANCELLED');
  const activeClubs      = clubs.filter(c => c.isActive);
  const pendingMembers   = members.filter(m => m.role === 'PENDING');

  const totalCapacity    = publishedEvents.reduce((s,e) => s+e.capacity, 0);
  const totalAttendees   = publishedEvents.reduce((s,e) => s+e.currentAttendees, 0);
  const avgOccupancy     = totalCapacity > 0 ? Math.round((totalAttendees/totalCapacity)*100) : 0;

  const eventsByClub = clubs.map(c => ({
    label: c.name.split(' ').slice(0,2).join(' '),
    value: MOCK_EVENTS.filter(e => e.clubId === c.id).length,
  }));

  const membersByClub = clubs.map(c => ({
    label: c.name.split(' ').slice(0,2).join(' '),
    value: c.memberCount,
  }));

  return (
    <DashboardLayout title="Raporlar">

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">Raporlar & Analitik</h2>
          <p className="text-sm text-surface-500 mt-0.5">
            {isSKS ? 'SKS Yöneticisi görünümü' : 'Süper Admin görünümü'} — tüm kulüpler
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => alert('PDF raporu indiriliyor (demo)')}>
          📥 PDF İndir
        </Button>
      </div>

      {/* Kulüp filtresi */}
      <div className="flex gap-2 flex-wrap mb-6">
        <button onClick={() => setSelectedClub('all')}
          className={cn('px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
            selectedClub==='all'?'bg-brand-600 text-white border-brand-600':'bg-white text-surface-600 border-surface-200 hover:border-brand-300')}>
          Tüm Kulüpler
        </button>
        {clubs.map(c => (
          <button key={c.id} onClick={() => setSelectedClub(c.id)}
            className={cn('px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
              selectedClub===c.id?'bg-brand-600 text-white border-brand-600':'bg-white text-surface-600 border-surface-200 hover:border-brand-300')}>
            {c.name.split(' ').slice(0,2).join(' ')}
          </button>
        ))}
      </div>

      {/* KPI kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label:'Aktif Kulüp', value:activeClubs.length, total:clubs.length, color:'#1a45e8', icon:'🏛' },
          { label:'Yayında Etkinlik', value:publishedEvents.length, total:events.length, color:'#1D9E75', icon:'📅' },
          { label:'Toplam Üye', value:members.length, total:undefined, color:'#534AB7', icon:'👥' },
          { label:'Bekleyen Üyelik', value:pendingMembers.length, total:undefined, color:'#BA7517', icon:'⏳' },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{k.icon}</span>
            </div>
            <p className="text-2xl font-display font-bold text-surface-900">{k.value}</p>
            {k.total !== undefined && <p className="text-xs text-surface-400">/ {k.total} toplam</p>}
            <p className="text-sm text-surface-500 mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

        {/* Doluluk oranları */}
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
          <h4 className="font-display font-semibold text-surface-900 mb-4">Etkinlik Doluluk Oranı</h4>
          <div className="flex justify-around">
            <DonutRing value={totalAttendees} total={totalCapacity} color="#1a45e8" label="Genel doluluk"/>
            <DonutRing value={publishedEvents.length} total={events.length} color="#1D9E75" label="Yayın oranı"/>
          </div>
          <div className="mt-4 p-3 bg-surface-50 rounded-xl">
            <p className="text-xs text-surface-600 text-center">
              {totalAttendees} / {totalCapacity} kontenjan dolu — ortalama <strong>%{avgOccupancy}</strong>
            </p>
          </div>
        </div>

        {/* Etkinlik durumu dağılımı */}
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
          <h4 className="font-display font-semibold text-surface-900 mb-4">Etkinlik Durumu</h4>
          <div className="flex flex-col gap-3">
            {[
              { label:'Yayında',    count:publishedEvents.length, color:'bg-emerald-500', text:'text-emerald-700' },
              { label:'Taslak',     count:draftEvents.length,     color:'bg-surface-400', text:'text-surface-600' },
              { label:'İptal',      count:cancelledEvents.length, color:'bg-red-500',     text:'text-red-700' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn('w-3 h-3 rounded-full', s.color)}/>
                  <span className="text-sm text-surface-600">{s.label}</span>
                </div>
                <span className={cn('text-sm font-display font-bold', s.text)}>{s.count}</span>
              </div>
            ))}
          </div>

          {/* Üyelik dağılımı */}
          <div className="mt-5 pt-4 border-t border-surface-100">
            <p className="text-xs font-display font-semibold text-surface-500 mb-3">Üyelik Durumu</p>
            {[
              { label:'Aktif Üye',   count:members.filter(m=>m.role==='MEMBER'||m.role==='PRESIDENT'||m.role==='VICE_PRESIDENT').length, color:'bg-brand-500' },
              { label:'Beklemede',   count:pendingMembers.length, color:'bg-amber-500' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={cn('w-3 h-3 rounded-full', s.color)}/>
                  <span className="text-sm text-surface-600">{s.label}</span>
                </div>
                <span className="text-sm font-display font-bold text-surface-800">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Kulüp bazlı kıyaslama */}
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
          <h4 className="font-display font-semibold text-surface-900 mb-1">Kulüp Bazlı Üye Sayısı</h4>
          <p className="text-xs text-surface-400 mb-4">En aktif kulüpler</p>
          <BarChart data={membersByClub} color="bg-brand-500"/>
        </div>
      </div>

      {/* Etkinlik tablosu */}
      <div className="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden mb-8">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <h4 className="font-display font-semibold text-surface-900">Etkinlik Detay Tablosu</h4>
          <span className="text-xs text-surface-400">{events.length} etkinlik</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-100">
                {['Etkinlik','Kulüp','Tarih','Kapasite','Doluluk','Durum'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-surface-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map(e => {
                const pct = Math.round((e.currentAttendees/e.capacity)*100);
                return (
                  <tr key={e.id} className="border-b border-surface-50 hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-surface-900 text-xs leading-tight">{e.title}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-500">{e.clubName.split(' ').slice(0,2).join(' ')}</td>
                    <td className="px-4 py-3 text-xs text-surface-500 whitespace-nowrap">{formatDateShort(e.startTime)}</td>
                    <td className="px-4 py-3 text-xs text-surface-800 font-mono">{e.currentAttendees}/{e.capacity}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-surface-100 rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full', pct>=100?'bg-red-500':pct>=80?'bg-amber-500':'bg-emerald-500')} style={{width:`${Math.min(pct,100)}%`}}/>
                        </div>
                        <span className="text-xs text-surface-500">%{pct}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', {
                        PUBLISHED:'bg-emerald-50 text-emerald-700',
                        DRAFT:'bg-surface-100 text-surface-500',
                        CANCELLED:'bg-red-50 text-red-600',
                        COMPLETED:'bg-brand-50 text-brand-700',
                      }[e.status])}>
                        {({PUBLISHED:'Yayında',DRAFT:'Taslak',CANCELLED:'İptal',COMPLETED:'Tamamlandı'})[e.status]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kulüp kartları */}
      <div className="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-100">
          <h4 className="font-display font-semibold text-surface-900">Kulüp Özet Kartları</h4>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {clubs.map(c => {
            const cEvents   = MOCK_EVENTS.filter(e => e.clubId === c.id);
            const cPublished = cEvents.filter(e => e.status==='PUBLISHED');
            const cMembers  = MOCK_MEMBERSHIPS.filter(m => m.clubId === c.id);
            const cPending  = cMembers.filter(m => m.role==='PENDING');
            return (
              <div key={c.id} className={cn('p-4 rounded-xl border', c.isActive?'border-surface-100':'border-red-100 bg-red-50/30')}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center text-sm font-bold text-brand-700">
                    {c.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-display font-semibold text-surface-900 truncate">{c.name}</p>
                    <p className="text-[10px] text-surface-500">{c.isActive ? '● Aktif' : '● Askıda'}</p>
                  </div>
                  {isAdmin && !c.isActive && (
                    <Button variant="secondary" size="xs" onClick={() => alert(`${c.name} aktifleştirildi (demo)`)}>
                      Aktifleştir
                    </Button>
                  )}
                  {isAdmin && c.isActive && (
                    <Button variant="danger" size="xs" onClick={() => alert(`${c.name} askıya alındı (demo)`)}>
                      Askıya Al
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { v:c.memberCount, l:'Üye' },
                    { v:cPublished.length, l:'Etkinlik' },
                    { v:cPending.length, l:'Bekleyen' },
                  ].map(s => (
                    <div key={s.l} className="bg-surface-50 rounded-lg py-2">
                      <p className="text-sm font-display font-bold text-surface-900">{s.v}</p>
                      <p className="text-[10px] text-surface-500">{s.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};
