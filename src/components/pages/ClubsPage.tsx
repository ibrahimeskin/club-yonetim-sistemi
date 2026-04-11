// ============================================================
// src/components/pages/ClubsPage.tsx
// PDF Bölüm 5.3 — Clubs API + Bounded Context
// ============================================================
import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { SearchFilter, RoleBadge, TagList, Modal } from '@/components/molecules';
import { Button, Avatar, EmptyState } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { MOCK_CLUBS, MOCK_MEMBERSHIPS, MOCK_EVENTS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import type { Club } from '@/types';

const PlusIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3v10M3 8h10" strokeLinecap="round"/></svg>;
const UsersIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6" cy="5" r="2.5"/><path d="M1 13.5c0-2.5 2.2-4 5-4s5 1.5 5 4" strokeLinecap="round"/><path d="M11 4a2.5 2.5 0 010 5M15 13.5c0-2-1.5-3.2-4-3.5" strokeLinecap="round"/></svg>;
const CalIcon   = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="2.5" width="14" height="12" rx="2"/><path d="M1 6.5h14M5 1v3M11 1v3" strokeLinecap="round"/></svg>;
const CheckIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round"/></svg>;

// Kulüp logosu (renkli initial)
const ClubLogo = ({ name, size='md' }: { name:string; size?:'sm'|'md'|'lg' }) => {
  const colors = ['bg-brand-500','bg-purple-500','bg-emerald-500','bg-amber-500','bg-rose-500','bg-cyan-500'];
  const color  = colors[name.charCodeAt(0) % colors.length];
  const sizes  = { sm:'w-10 h-10 text-sm', md:'w-14 h-14 text-xl', lg:'w-20 h-20 text-2xl' };
  return (
    <div className={cn('rounded-2xl flex items-center justify-center font-display font-bold text-white shrink-0', color, sizes[size])}>
      {name[0]}
    </div>
  );
};

// Kulüp Detay Modalı
const ClubDetailModal = ({ club, onClose }: { club:Club; onClose:()=>void }) => {
  const [tab, setTab] = useState<'info'|'members'|'events'>('info');
  const [joining, setJoining] = useState(false);
  const [joined,  setJoined]  = useState(false);

  const user        = useAuthStore(s=>s.user);
  const clubRole    = useAuthStore(s=>s.clubRoles.find(r=>r.clubId===club.id));
  const isGlobal    = useAuthStore(s=>s.globalRole !== null);
  const canManage   = useAuthStore(s=>s.canManageClub(club.id));

  const members  = MOCK_MEMBERSHIPS.filter(m=>m.clubId===club.id);
  const events   = MOCK_EVENTS.filter(e=>e.clubId===club.id);

  const handleJoin = async () => {
    setJoining(true);
    await new Promise(r=>setTimeout(r,800));
    setJoined(true);
    setJoining(false);
  };

  return (
    <Modal open onClose={onClose} title="" maxWidth="max-w-2xl">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6 -mt-1">
        <ClubLogo name={club.name} size="lg"/>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-display font-bold text-surface-900">{club.name}</h2>
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', club.isActive?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600')}>
              {club.isActive ? '● Aktif' : '● Askıda'}
            </span>
          </div>
          <p className="text-sm text-surface-500 mt-0.5">Başkan: {club.presidentName}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-surface-500">
            <span className="flex items-center gap-1"><UsersIcon/>{club.memberCount} üye</span>
            <span className="flex items-center gap-1"><CalIcon/>{events.length} etkinlik</span>
          </div>
          <div className="mt-2"><TagList tags={club.tags}/></div>
        </div>
      </div>

      {/* Üyelik durumu + aksiyon */}
      {user && (
        <div className="mb-5 p-3 rounded-xl border flex items-center justify-between gap-3"
          style={{ borderColor: clubRole ? '#bbf7d0' : '#e4e8f2', backgroundColor: clubRole ? '#f0fdf4' : '#f8f9fc' }}>
          <div>
            {clubRole ? (
              <div className="flex items-center gap-2">
                <CheckIcon/>
                <span className="text-sm font-display font-medium text-emerald-700">Bu kulüpteki rolün:</span>
                <RoleBadge role={clubRole.role} size="sm"/>
              </div>
            ) : joined ? (
              <p className="text-sm text-amber-700 font-medium">⏳ Üyelik talebiniz gönderildi (PENDING)</p>
            ) : (
              <p className="text-sm text-surface-600">Bu kulübe henüz üye değilsin</p>
            )}
          </div>
          {!clubRole && !joined && (
            <Button variant="primary" size="sm" loading={joining} onClick={handleJoin}>
              Katılmak İstiyorum
            </Button>
          )}
          {canManage && (
            <Button variant="outline" size="sm">Kulübü Yönet</Button>
          )}
        </div>
      )}

      {/* Tab seçici */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-xl mb-5">
        {([
          { key:'info',    label:'Hakkında' },
          { key:'members', label:`Üyeler (${members.length})` },
          { key:'events',  label:`Etkinlikler (${events.length})` },
        ] as const).map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)}
            className={cn('flex-1 py-2 rounded-lg text-sm font-medium transition-all', tab===t.key?'bg-white shadow-sm text-surface-900':'text-surface-500 hover:text-surface-700')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab içerikleri */}
      {tab==='info' && (
        <p className="text-sm text-surface-600 leading-relaxed">{club.description}</p>
      )}

      {tab==='members' && (
        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
          {members.length === 0 ? (
            <EmptyState icon="👥" title="Henüz üye yok"/>
          ) : members.map(m=>(
            <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 border border-surface-100">
              <Avatar name={m.user?.fullName||'?'} size="sm"/>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-semibold text-surface-900 truncate">{m.user?.fullName}</p>
                <p className="text-xs text-surface-500">{m.user?.studentNumber}</p>
              </div>
              <RoleBadge role={m.role} size="sm"/>
              {canManage && m.role === 'PENDING' && (
                <div className="flex gap-1">
                  <Button variant="primary" size="xs" onClick={()=>alert('Üyelik onaylandı (demo)')}>Onayla</Button>
                  <Button variant="danger" size="xs" onClick={()=>alert('Üyelik reddedildi (demo)')}>Reddet</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab==='events' && (
        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
          {events.length === 0 ? (
            <EmptyState icon="📅" title="Etkinlik bulunamadı"/>
          ) : events.map(e=>(
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 border border-surface-100">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex flex-col items-center justify-center shrink-0">
                <span className="text-xs font-bold text-brand-700">{new Date(e.startTime).getDate()}</span>
                <span className="text-[10px] text-brand-500">{new Date(e.startTime).toLocaleString('tr-TR',{month:'short'})}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-semibold text-surface-900 truncate">{e.title}</p>
                <p className="text-xs text-surface-500">{e.location}</p>
              </div>
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', e.status==='PUBLISHED'?'bg-emerald-50 text-emerald-700':'bg-surface-100 text-surface-500')}>
                {e.status==='PUBLISHED'?'Yayında':'Taslak'}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-surface-100">
        <Button variant="secondary" size="md" fullWidth onClick={onClose}>Kapat</Button>
      </div>
    </Modal>
  );
};

// Kulüp Kartı
const ClubCard = ({ club, onClick }: { club:Club; onClick:()=>void }) => {
  const clubRole = useAuthStore(s=>s.clubRoles.find(r=>r.clubId===club.id));
  const events   = MOCK_EVENTS.filter(e=>e.clubId===club.id && e.status==='PUBLISHED');

  return (
    <div onClick={onClick}
      className={cn(
        'bg-white rounded-2xl shadow-card border overflow-hidden',
        'hover:shadow-card-hover transition-all duration-200 cursor-pointer group',
        club.isActive ? 'border-surface-100' : 'border-surface-100 opacity-70'
      )}>
      <div className="h-1 w-full bg-gradient-to-r from-brand-500 to-purple-500"/>
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <ClubLogo name={club.name} size="md"/>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <h3 className="font-display font-semibold text-surface-900 text-sm leading-tight">{club.name}</h3>
              {!club.isActive && <span className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded-full">Askıda</span>}
            </div>
            <p className="text-xs text-surface-500">Başkan: {club.presidentName}</p>
          </div>
          {clubRole && <RoleBadge role={clubRole.role} size="sm"/>}
        </div>

        <p className="text-xs text-surface-500 line-clamp-2 leading-relaxed mb-3">{club.description}</p>

        <TagList tags={club.tags} max={3}/>

        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-surface-100 text-xs text-surface-500">
          <span className="flex items-center gap-1"><UsersIcon/>{club.memberCount} üye</span>
          <span className="flex items-center gap-1"><CalIcon/>{events.length} aktif etkinlik</span>
        </div>
      </div>
    </div>
  );
};

// Ana Sayfa
export const ClubsPage: React.FC = () => {
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');
  const [selected, setSelected]   = useState<Club|null>(null);
  const [showNew, setShowNew]     = useState(false);

  const isGlobal   = useAuthStore(s=>s.globalRole !== null);
  const isSuperAdmin = useAuthStore(s=>s.hasGlobalRole('SUPER_ADMIN'));

  const filtered = useMemo(()=>
    MOCK_CLUBS.filter(c=>{
      const ms = !search || c.name.toLowerCase().includes(search.toLowerCase());
      const mf = filter==='all' || (filter==='active'&&c.isActive) || (filter==='inactive'&&!c.isActive);
      return ms && mf;
    }), [search, filter]);

  return (
    <DashboardLayout title="Kulüpler">

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">Kulüpler</h2>
          <p className="text-sm text-surface-500 mt-0.5">Kampüsteki tüm öğrenci kulüplerini incele</p>
        </div>
        {isSuperAdmin && (
          <Button variant="primary" size="sm" leftIcon={<PlusIcon/>} onClick={()=>setShowNew(true)}>
            Yeni Kulüp
          </Button>
        )}
      </div>

      <SearchFilter
        value={search} onChange={setSearch}
        placeholder="Kulüp ara..."
        filters={[{value:'all',label:'Tümü'},{value:'active',label:'Aktif'},{value:'inactive',label:'Askıda'}]}
        activeFilter={filter} onFilterChange={setFilter}
        className="mb-6"
      />

      <p className="text-xs text-surface-400 mb-4">{filtered.length} kulüp</p>

      {filtered.length === 0 ? (
        <EmptyState icon="🏛" title="Kulüp bulunamadı"/>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((club, i) => (
            <div key={club.id} className="anim-hidden animate-fade-up"
              style={{ animationDelay:`${i*0.03}s`, animationFillMode:'forwards' }}>
              <ClubCard club={club} onClick={()=>setSelected(club)}/>
            </div>
          ))}
        </div>
      )}

      {selected && <ClubDetailModal club={selected} onClose={()=>setSelected(null)}/>}

      {showNew && (
        <Modal open onClose={()=>setShowNew(false)} title="Yeni Kulüp Oluştur" maxWidth="max-w-md">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-display font-medium text-surface-700">Kulüp Adı</label>
              <input className="h-10 rounded-xl border border-surface-200 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="Kulüp adı"/>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-display font-medium text-surface-700">Açıklama</label>
              <textarea className="rounded-xl border border-surface-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 resize-none" rows={3} placeholder="Kulüp hakkında kısa bir açıklama"/>
            </div>
            <div className="flex gap-3 pt-1">
              <Button variant="secondary" size="md" fullWidth onClick={()=>setShowNew(false)}>İptal</Button>
              <Button variant="primary" size="md" fullWidth onClick={()=>{alert('Kulüp oluşturuldu (demo)');setShowNew(false);}}>Oluştur</Button>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
};
