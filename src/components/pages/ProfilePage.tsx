// ============================================================
// src/components/pages/ProfilePage.tsx
// PDF Bölüm 6.3 — Bounded Context: Identity, Clubs, Events
// ============================================================
import React, { useState } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { RoleBadge, TagList, Modal } from '@/components/molecules';
import { Button, Avatar, Input, Textarea } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { MOCK_ATTENDANCES, MOCK_EVENTS } from '@/lib/mockData';
import { cn, formatDate, formatDateTime } from '@/lib/utils';

const EditIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M11.5 2.5a1.5 1.5 0 012.12 2.12L5 13.25 2 14l.75-3L11.5 2.5z" strokeLinejoin="round"/></svg>;
const CheckIcon= () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const MailIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 5 7-5" strokeLinecap="round"/></svg>;
const IdIcon   = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="3" width="14" height="10" rx="2"/><circle cx="5.5" cy="8" r="1.5"/><path d="M9 7h4M9 9.5h3" strokeLinecap="round"/></svg>;
const KeyIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6.5" cy="8" r="4"/><path d="M10 8.5l2 1.5M10 8.5l2-1.5M10 8h5" strokeLinecap="round"/></svg>;

// ── Sekme bileşeni ──────────────────────────────────────────
const TABS = [
  { key:'overview', label:'Genel Bakış' },
  { key:'clubs',    label:'Kulüplerim' },
  { key:'events',   label:'Etkinliklerim' },
  { key:'settings', label:'Ayarlar' },
];

// ── Genel Bakış ─────────────────────────────────────────────
const OverviewTab = () => {
  const user       = useAuthStore(s=>s.user);
  const globalRole = useAuthStore(s=>s.globalRole);
  const clubRoles  = useAuthStore(s=>s.clubRoles);

  const myEvents     = MOCK_ATTENDANCES;
  const upcoming     = MOCK_EVENTS.filter(e=>e.status==='PUBLISHED').slice(0,2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kart: Kimlik */}
      <div className="lg:col-span-1 bg-white rounded-2xl shadow-card border border-surface-100 p-6">
        <div className="flex flex-col items-center text-center mb-6">
          <Avatar name={user?.fullName||'?'} size="xl" className="mb-3"/>
          <h3 className="text-lg font-display font-bold text-surface-900">{user?.fullName}</h3>
          <p className="text-sm text-surface-500 mt-0.5">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-2">
            {user?.emailVerified ? (
              <span className="text-xs flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"><CheckIcon/>E-posta doğrulandı</span>
            ) : (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">⚠ E-posta doğrulanmadı</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-50">
            <IdIcon/><div><p className="text-xs text-surface-400 leading-none">Öğrenci No</p><p className="text-sm font-display font-semibold mt-0.5">{user?.studentNumber}</p></div>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-50">
            <MailIcon/><div><p className="text-xs text-surface-400 leading-none">E-posta</p><p className="text-xs font-mono mt-0.5 break-all">{user?.email}</p></div>
          </div>
        </div>

        {/* Roller */}
        <div className="mt-5 pt-4 border-t border-surface-100">
          <p className="text-xs font-display font-semibold text-surface-500 uppercase tracking-wide mb-2">Roller</p>
          <div className="flex flex-wrap gap-1.5">
            {globalRole && <RoleBadge role={globalRole}/>}
            {clubRoles.map(r=>(
              <RoleBadge key={r.clubId} role={r.role}/>
            ))}
            {!globalRole && clubRoles.length===0 && (
              <span className="text-xs text-surface-400">Henüz rol atanmadı</span>
            )}
          </div>
        </div>
      </div>

      {/* Sağ sütun */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {/* Katıldığı etkinlikler */}
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
          <h4 className="font-display font-semibold text-surface-900 mb-4">Katıldığım Etkinlikler</h4>
          {myEvents.length === 0 ? (
            <p className="text-sm text-surface-400">Henüz hiçbir etkinliğe katılmadın.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {myEvents.map(a=>{
                const ev = MOCK_EVENTS.find(e=>e.id===a.eventId);
                if (!ev) return null;
                return (
                  <div key={a.eventId} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 border border-surface-100">
                    <div className="w-10 h-10 rounded-lg bg-brand-50 flex flex-col items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-brand-700 leading-none">{new Date(ev.startTime).getDate()}</span>
                      <span className="text-[10px] text-brand-500">{new Date(ev.startTime).toLocaleString('tr-TR',{month:'short'})}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-display font-semibold text-surface-900 truncate">{ev.title}</p>
                      <p className="text-xs text-surface-500">{ev.clubName}</p>
                    </div>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', a.checkInMethod==='QR'?'bg-brand-50 text-brand-600':'bg-surface-100 text-surface-500')}>
                      {a.checkInMethod}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Yaklaşan etkinlikler */}
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
          <h4 className="font-display font-semibold text-surface-900 mb-4">Yaklaşan Etkinlikler</h4>
          <div className="flex flex-col gap-2">
            {upcoming.map(e=>(
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 border border-surface-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-emerald-700 leading-none">{new Date(e.startTime).getDate()}</span>
                  <span className="text-[10px] text-emerald-500">{new Date(e.startTime).toLocaleString('tr-TR',{month:'short'})}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-display font-semibold text-surface-900 truncate">{e.title}</p>
                  <p className="text-xs text-surface-500">{e.clubName} · {e.currentAttendees}/{e.capacity} katılımcı</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Kulüplerim ──────────────────────────────────────────────
const ClubsTab = () => {
  const clubRoles = useAuthStore(s=>s.clubRoles);
  return (
    <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-6">
      <h4 className="font-display font-semibold text-surface-900 mb-4">Üye Olduğum Kulüpler</h4>
      {clubRoles.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🏛</div>
          <p className="font-display font-medium text-surface-600">Henüz hiçbir kulübe üye değilsin</p>
          <p className="text-sm text-surface-500 mt-1">Kulüpler sayfasından katılım talebinde bulunabilirsin</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {clubRoles.map(r=>(
            <div key={r.clubId} className="flex items-center gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
              <div className="w-12 h-12 rounded-xl bg-brand-500 flex items-center justify-center text-white font-display font-bold text-lg shrink-0">
                {r.clubName[0]}
              </div>
              <div className="flex-1">
                <p className="font-display font-semibold text-surface-900">{r.clubName}</p>
                <p className="text-xs text-surface-500 mt-0.5">Katılım: {formatDate(r.joinedAt)}</p>
              </div>
              <RoleBadge role={r.role}/>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Etkinliklerim ──────────────────────────────────────────
const EventsTab = () => {
  const myAttendances = MOCK_ATTENDANCES;
  return (
    <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-6">
      <h4 className="font-display font-semibold text-surface-900 mb-4">Etkinlik Geçmişim</h4>
      {myAttendances.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">📅</div>
          <p className="font-display font-medium text-surface-600">Henüz hiçbir etkinliğe katılmadın</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {myAttendances.map(a=>{
            const ev = MOCK_EVENTS.find(e=>e.id===a.eventId);
            if (!ev) return null;
            return (
              <div key={a.eventId} className="p-4 rounded-xl bg-surface-50 border border-surface-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-surface-900">{ev.title}</p>
                    <p className="text-sm text-surface-500 mt-0.5">{ev.clubName}</p>
                    <p className="text-xs text-surface-400 mt-1">{formatDateTime(ev.startTime)} · {ev.location}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium">✓ Katıldı</span>
                    <span className="text-xs text-surface-400">{a.checkInMethod}</span>
                  </div>
                </div>
                {/* DÜZELTİLEN KISIM: className yerine div ile sarmalandı */}
                <div className="mt-2">
                  <TagList tags={ev.tags} max={3} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── Ayarlar ────────────────────────────────────────────────
const SettingsTab = () => {
  const user    = useAuthStore(s=>s.user);
  const logout  = useAuthStore(s=>s.logout);
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r=>setTimeout(r,800));
    setSaving(false);
    alert('Profil güncellendi (demo)');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Profil bilgileri */}
      <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-6">
        <h4 className="font-display font-semibold text-surface-900 mb-4">Profil Bilgileri</h4>
        <div className="flex flex-col gap-4">
          <Input label="Ad Soyad" defaultValue={user?.fullName} placeholder="Adınız Soyadınız"/>
          <Input label="E-posta" defaultValue={user?.email} disabled hint="E-posta değiştirilemez"/>
          <Input label="Öğrenci No" defaultValue={user?.studentNumber} disabled/>
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>Kaydet</Button>
        </div>
      </div>

      {/* Şifre + tehlikeli işlemler */}
      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-6">
          <h4 className="font-display font-semibold text-surface-900 mb-4">Şifre Değiştir</h4>
          <div className="flex flex-col gap-4">
            <Input label="Mevcut Şifre" type="password" placeholder="••••••••" leftIcon={<KeyIcon/>}/>
            <Input label="Yeni Şifre" type="password" placeholder="••••••••" leftIcon={<KeyIcon/>}/>
            <Input label="Yeni Şifre (Tekrar)" type="password" placeholder="••••••••" leftIcon={<KeyIcon/>}/>
            <Button variant="secondary" size="md" onClick={()=>alert('Şifre değiştirildi (demo)')}>Şifreyi Güncelle</Button>
          </div>
        </div>

        <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
          <h4 className="font-display font-semibold text-red-800 mb-2">Tehlikeli Bölge</h4>
          <p className="text-xs text-red-600 mb-4">Bu işlemler geri alınamaz.</p>
          <div className="flex flex-col gap-2">
            <Button variant="danger" size="sm" onClick={logout}>Çıkış Yap</Button>
            <Button variant="secondary" size="sm" onClick={()=>alert('Hesap askıya alma talebi gönderildi (demo)')}>
              Hesabımı Askıya Al
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Ana ProfilePage ────────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const [tab, setTab] = useState<'overview'|'clubs'|'events'|'settings'>('overview');
  const user = useAuthStore(s=>s.user);

  return (
    <DashboardLayout title="Profilim">

      {/* Profil başlığı */}
      <div className="flex items-center gap-4 mb-6 anim-hidden animate-fade-up" style={{ animationFillMode:'forwards' }}>
        <Avatar name={user?.fullName||'?'} size="lg"/>
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">{user?.fullName}</h2>
          <p className="text-sm text-surface-500">{user?.email} · {user?.studentNumber}</p>
        </div>
      </div>

      {/* Tab barı */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-2xl mb-6 w-fit">
        {TABS.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key as typeof tab)}
            className={cn('px-4 py-2 rounded-xl text-sm font-display font-medium transition-all whitespace-nowrap',
              tab===t.key?'bg-white shadow-sm text-surface-900':'text-surface-500 hover:text-surface-700')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab içerikleri */}
      {tab==='overview' && <OverviewTab/>}
      {tab==='clubs'    && <ClubsTab/>}
      {tab==='events'   && <EventsTab/>}
      {tab==='settings' && <SettingsTab/>}

    </DashboardLayout>
  );
};