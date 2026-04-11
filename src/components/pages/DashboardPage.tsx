// ============================================================
// src/components/pages/DashboardPage.tsx
// ============================================================
import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { StatCard, SearchFilter } from '@/components/molecules';
import { EventCard } from '@/components/organisms/EventCard';
import { useAuthStore } from '@/store/authStore';
import { MOCK_EVENTS, MOCK_STATS } from '@/lib/mockData';

const CalIcon  = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="4" width="16" height="14" rx="2"/><path d="M2 8h16M7 2v3M13 2v3" strokeLinecap="round"/></svg>;
const UsersIcon= () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="7" cy="7" r="3"/><path d="M1 18c0-3.5 2.5-5 6-5s6 1.5 6 5" strokeLinecap="round"/><path d="M13 5a3 3 0 010 6M18 18c0-3-2-4.5-5-5" strokeLinecap="round"/></svg>;
const StarIcon = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M10 2l2.4 5H18l-4.4 3.4 1.6 5.4L10 13l-5.2 2.8 1.6-5.4L2 7h5.6L10 2z" strokeLinejoin="round"/></svg>;
const ClubIcon = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="7" cy="7" r="3.5"/><circle cx="13" cy="7" r="3.5"/><path d="M3.5 17c0-3 2-4.5 4.5-4.5h4c2.5 0 4.5 1.5 4.5 4.5" strokeLinecap="round"/></svg>;

const FILTERS = [
  { value:'all', label:'Tümü' },
  { value:'PUBLISHED', label:'Yayında' },
  { value:'DRAFT', label:'Taslak' },
];

export const DashboardPage: React.FC = () => {
  const user      = useAuthStore(s => s.user);
  const clubRoles = useAuthStore(s => s.clubRoles);

  const [search, setSearch]             = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() =>
    MOCK_EVENTS.filter(e => {
      const matchSearch = !search ||
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.clubName.toLowerCase().includes(search.toLowerCase()) ||
        e.location.toLowerCase().includes(search.toLowerCase());
      const matchFilter = activeFilter === 'all' || e.status === activeFilter;
      return matchSearch && matchFilter;
    }), [search, activeFilter]);

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  })();

  return (
    <DashboardLayout title="Ana Sayfa">

      {/* Karşılama */}
      <section className="mb-8 anim-hidden animate-fade-up" style={{ animationFillMode:'forwards' }}>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-surface-900">
          {greeting}, <span className="text-brand-600">{user?.fullName.split(' ')[0] ?? 'Öğrenci'}</span> 👋
        </h2>
        <p className="text-surface-500 mt-1 text-sm sm:text-base">
          {clubRoles.length > 0
            ? `${clubRoles.length} kulüpte aktifsin. Bugün ne yapmak istersin?`
            : 'Kulüplere katılarak etkinlikleri takip etmeye başla.'}
        </p>
      </section>

      {/* İstatistikler */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label:'Toplam Etkinlik',    value:MOCK_STATS.totalEvents,    icon:<CalIcon/>,   color:'brand'   as const, delay:'d1' },
          { label:'Toplam Üye',         value:MOCK_STATS.totalMembers,   icon:<UsersIcon/>, color:'emerald' as const, delay:'d2' },
          { label:'Yayındaki Etkinlik', value:MOCK_STATS.publishedEvents,icon:<StarIcon/>,  color:'amber'   as const, delay:'d3' },
          { label:'Aktif Kulüp',        value:MOCK_STATS.activeClubs,    icon:<ClubIcon/>,  color:'purple'  as const, delay:'d4' },
        ].map(s => (
          <div key={s.label} className={`anim-hidden animate-fade-up ${s.delay}`} style={{ animationFillMode:'forwards' }}>
            <StatCard label={s.label} value={s.value} icon={s.icon} color={s.color}/>
          </div>
        ))}
      </section>

      {/* Etkinlikler */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-semibold text-surface-900">Etkinlikler</h3>
          <span className="text-xs text-surface-400">{filtered.length} sonuç</span>
        </div>

        <SearchFilter
          value={search} onChange={setSearch}
          placeholder="Etkinlik, kulüp veya yer ara..."
          filters={FILTERS} activeFilter={activeFilter} onFilterChange={setActiveFilter}
          className="mb-6"
        />

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((event, i) => (
              <div key={event.id} className="anim-hidden animate-fade-up"
                style={{ animationDelay:`${i*0.04}s`, animationFillMode:'forwards' }}>
                <EventCard
                  event={event}
                  onAttend={async () => { await new Promise(r => setTimeout(r, 800)); }}
                  onManage={id => alert(`Yönetim sayfası: ${id}`)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-display font-semibold text-surface-600">Sonuç bulunamadı</p>
            <p className="text-sm text-surface-500 mt-1">Farklı bir arama terimi deneyin</p>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
};
