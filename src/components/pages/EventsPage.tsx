// ============================================================
// src/components/pages/EventsPage.tsx
// PDF Bölüm 5.4 — Events API endpoint'lerine dayalı sayfa
// ============================================================
import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { SearchFilter, StatusChip, OccupancyBar, TagList, Modal } from '@/components/molecules';
import { EventCard } from '@/components/organisms/EventCard';
import { Button, EmptyState } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { MOCK_EVENTS } from '@/lib/mockData';
import { cn, formatDate, formatTime } from '@/lib/utils';
import type { Event } from '@/types';

const PlusIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3v10M3 8h10" strokeLinecap="round"/></svg>;
const CalIcon   = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="2.5" width="14" height="12" rx="2"/><path d="M1 6.5h14M5 1v3M11 1v3" strokeLinecap="round"/></svg>;
const PinIcon   = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 1.5a4.5 4.5 0 014.5 4.5c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 018 1.5z"/><circle cx="8" cy="6" r="1.5"/></svg>;
const UsersIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6" cy="5" r="2.5"/><path d="M1 13.5c0-2.5 2.2-4 5-4s5 1.5 5 4" strokeLinecap="round"/><path d="M11 4a2.5 2.5 0 010 5M15 13.5c0-2-1.5-3.2-4-3.5" strokeLinecap="round"/></svg>;
const QrIcon    = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="1" width="5" height="5" rx="1"/><rect x="10" y="1" width="5" height="5" rx="1"/><rect x="1" y="10" width="5" height="5" rx="1"/><path d="M10 10h1M12 10h3M10 12v1M10 14h1M12 12h1M14 12v3M12 15h2" strokeLinecap="round"/></svg>;

const STATUS_FILTERS = [
  { value:'all', label:'Tümü' },
  { value:'PUBLISHED', label:'Yayında' },
  { value:'DRAFT', label:'Taslak' },
  { value:'COMPLETED', label:'Tamamlandı' },
  { value:'CANCELLED', label:'İptal' },
];

// ── Etkinlik Detay Modalı ──────────────────────────────────
const EventDetailModal = ({ event, onClose, onAttend }: { event:Event; onClose:()=>void; onAttend:(id:string)=>Promise<void> }) => {
  const [loading, setLoading] = useState(false);
  const [attended, setAttended] = useState(false);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const isPresident = useAuthStore(s => s.hasClubRole(event.clubId, 'PRESIDENT'));
  const isMember    = useAuthStore(s => s.hasClubRole(event.clubId, 'MEMBER'));
  const isGlobal    = useAuthStore(s => s.globalRole !== null);
  const isFull = event.currentAttendees >= event.capacity;
  const canManage = isPresident || isGlobal;

  const handle = async () => {
    setLoading(true);
    await onAttend(event.id);
    setAttended(true);
    setLoading(false);
  };

  return (
    <Modal open onClose={onClose} title="Etkinlik Detayı" maxWidth="max-w-xl">
      <div className="flex flex-col gap-5">
        {/* Başlık + durum */}
        <div>
          <div className="flex items-start justify-between gap-3 mb-1">
            <h2 className="text-lg font-display font-bold text-surface-900 leading-snug">{event.title}</h2>
            <StatusChip status={event.status}/>
          </div>
          <p className="text-sm text-brand-600 font-medium">{event.clubName}</p>
        </div>

        {/* Açıklama */}
        <p className="text-sm text-surface-600 leading-relaxed">{event.description}</p>

        {/* Meta bilgiler */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-surface-50 rounded-xl border border-surface-100">
          <div className="flex items-start gap-2.5">
            <CalIcon/>
            <div>
              <p className="text-xs text-surface-400 font-medium uppercase tracking-wide mb-0.5">Tarih & Saat</p>
              <p className="text-sm font-display font-semibold text-surface-800">{formatDate(event.startTime)}</p>
              <p className="text-xs text-surface-500">{formatTime(event.startTime)} – {formatTime(event.endTime)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <PinIcon/>
            <div>
              <p className="text-xs text-surface-400 font-medium uppercase tracking-wide mb-0.5">Yer</p>
              <p className="text-sm font-display font-semibold text-surface-800">{event.location}</p>
              {event.latitude && <p className="text-xs text-surface-500">GPS Yoklama aktif</p>}
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UsersIcon/>
            <div>
              <p className="text-xs text-surface-400 font-medium uppercase tracking-wide mb-0.5">Kontenjan</p>
              <p className="text-sm font-display font-semibold text-surface-800">{event.currentAttendees} / {event.capacity}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <QrIcon/>
            <div>
              <p className="text-xs text-surface-400 font-medium uppercase tracking-wide mb-0.5">Yoklama</p>
              <p className="text-sm font-display font-semibold text-surface-800">
                {event.latitude ? 'GPS + QR' : 'QR / Manuel'}
              </p>
            </div>
          </div>
        </div>

        {/* Kontenjan çubuğu */}
        <OccupancyBar current={event.currentAttendees} capacity={event.capacity}/>

        {/* Etiketler */}
        <TagList tags={event.tags}/>

        {/* CTA */}
        {isAuthenticated && event.status === 'PUBLISHED' && (
          <div className="flex gap-3 pt-2 border-t border-surface-100">
            <Button variant="secondary" size="md" onClick={onClose} className="flex-1">Kapat</Button>
            {canManage ? (
              <Button variant="outline" size="md" className="flex-1">Etkinliği Yönet</Button>
            ) : attended ? (
              <div className="flex-1 flex items-center justify-center text-sm text-emerald-600 font-display font-medium">✓ Kaydoldunuz</div>
            ) : isMember ? (
              <Button variant="primary" size="md" className="flex-1" loading={loading} disabled={isFull} onClick={handle}>
                {isFull ? 'Kontenjan Dolu' : 'Katıl'}
              </Button>
            ) : (
              <p className="flex-1 text-xs text-surface-400 self-center text-center">Katılmak için kulübe üye olun</p>
            )}
          </div>
        )}
        {(!isAuthenticated || event.status !== 'PUBLISHED') && (
          <Button variant="secondary" size="md" onClick={onClose}>Kapat</Button>
        )}
      </div>
    </Modal>
  );
};

// ── Yeni Etkinlik Formu ────────────────────────────────────
const NewEventModal = ({ onClose }: { onClose: () => void }) => {
  const [form, setForm] = useState({ title:'', location:'', capacity:'', startTime:'', endTime:'' });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]:v }));

  return (
    <Modal open onClose={onClose} title="Yeni Etkinlik Oluştur" maxWidth="max-w-lg">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-display font-medium text-surface-700">Etkinlik Başlığı</label>
          <input className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value={form.title} onChange={e=>set('title',e.target.value)} placeholder="Etkinlik adını girin"/>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-display font-medium text-surface-700">Yer</label>
          <input className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Etkinlik yeri"/>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-display font-medium text-surface-700">Başlangıç</label>
            <input type="datetime-local" className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value={form.startTime} onChange={e=>set('startTime',e.target.value)}/>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-display font-medium text-surface-700">Bitiş</label>
            <input type="datetime-local" className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value={form.endTime} onChange={e=>set('endTime',e.target.value)}/>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-display font-medium text-surface-700">Kontenjan</label>
          <input type="number" min="1" className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value={form.capacity} onChange={e=>set('capacity',e.target.value)} placeholder="50"/>
        </div>
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-xs text-amber-700">
            ℹ Etkinlik <strong>DRAFT</strong> olarak oluşturulur. Yayınlamak için tekrar düzenleme yapmanız gerekir.
          </p>
        </div>
        <div className="flex gap-3 pt-1">
          <Button variant="secondary" size="md" fullWidth onClick={onClose}>İptal</Button>
          <Button variant="primary" size="md" fullWidth onClick={() => { alert('Etkinlik oluşturuldu (demo)'); onClose(); }}>Oluştur</Button>
        </div>
      </div>
    </Modal>
  );
};

// ── Ana Sayfa ──────────────────────────────────────────────
export const EventsPage: React.FC = () => {
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('all');
  const [selected, setSelected]     = useState<Event | null>(null);
  const [showNew, setShowNew]       = useState(false);
  const [view, setView]             = useState<'grid'|'list'>('grid');

  const isAnyPresident = useAuthStore(s => s.isAnyPresident());
  const isGlobal       = useAuthStore(s => s.globalRole !== null);
  const canCreate      = isAnyPresident || isGlobal;

  const filtered = useMemo(() =>
    MOCK_EVENTS.filter(e => {
      const ms = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.clubName.toLowerCase().includes(search.toLowerCase());
      const mf = filter === 'all' || e.status === filter;
      return ms && mf;
    }), [search, filter]);

  return (
    <DashboardLayout title="Etkinlikler">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">Etkinlikler</h2>
          <p className="text-sm text-surface-500 mt-0.5">Kulüplerin tüm etkinliklerini incele ve katıl</p>
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" leftIcon={<PlusIcon/>} onClick={() => setShowNew(true)}>
            Yeni Etkinlik
          </Button>
        )}
      </div>

      {/* Filtre + görünüm */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <SearchFilter
            value={search} onChange={setSearch}
            placeholder="Etkinlik veya kulüp ara..."
            filters={STATUS_FILTERS} activeFilter={filter} onFilterChange={setFilter}
          />
        </div>
        <div className="flex items-center gap-1 border border-surface-200 rounded-xl p-1 self-start sm:self-auto h-10">
          {(['grid','list'] as const).map(v => (
            <button key={v} onClick={()=>setView(v)}
              className={cn('px-3 py-1 rounded-lg text-xs font-medium transition-all', view===v?'bg-brand-600 text-white':'text-surface-500 hover:text-surface-800')}>
              {v==='grid' ? '⊞ Grid' : '≡ Liste'}
            </button>
          ))}
        </div>
      </div>

      {/* Sonuç sayısı */}
      <p className="text-xs text-surface-400 mb-4">{filtered.length} etkinlik bulundu</p>

      {/* Etkinlik listesi */}
      {filtered.length === 0 ? (
        <EmptyState icon="📅" title="Etkinlik bulunamadı" desc="Farklı arama veya filtre deneyin"/>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((event, i) => (
            <div key={event.id} className="anim-hidden animate-fade-up"
              style={{ animationDelay:`${i*0.03}s`, animationFillMode:'forwards' }}>
              <div className="cursor-pointer" onClick={() => setSelected(event)}>
                <EventCard event={event}
                  onAttend={async () => { await new Promise(r=>setTimeout(r,800)); }}
                  onManage={() => setSelected(event)}/>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(event => (
            <div key={event.id}
              onClick={() => setSelected(event)}
              className="bg-white rounded-2xl border border-surface-100 shadow-card hover:shadow-card-hover transition-all cursor-pointer p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex flex-col items-center justify-center shrink-0">
                <span className="text-sm font-display font-bold text-brand-700">{new Date(event.startTime).getDate()}</span>
                <span className="text-[10px] text-brand-500 uppercase">{new Date(event.startTime).toLocaleString('tr-TR',{month:'short'})}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-surface-900 truncate">{event.title}</p>
                <p className="text-xs text-surface-500 mt-0.5">{event.clubName} · {event.location}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusChip status={event.status} size="sm"/>
                <span className="text-xs text-surface-500">{event.currentAttendees}/{event.capacity}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <EventDetailModal event={selected} onClose={() => setSelected(null)}
          onAttend={async () => { await new Promise(r=>setTimeout(r,800)); }}/>
      )}
      {showNew && <NewEventModal onClose={() => setShowNew(false)}/>}
    </DashboardLayout>
  );
};
