// ============================================================
// src/components/pages/AdminPage.tsx
// PDF Bölüm 5.5 RBAC — SUPER_ADMIN only
// Use cases: Global Rol Ata, Kullanıcı Askıya Al, Kulüp Oluştur
// Endpoint: POST /api/v1/roles/global, PATCH /api/v1/users/:id/suspend
//           POST /api/v1/clubs, PATCH /api/v1/clubs/:id/deactivate
// ============================================================
import React, { useState } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { Button, Avatar, Input, EmptyState } from '@/components/atoms';
import { RoleBadge, Modal } from '@/components/molecules';
import { useAuthStore } from '@/store/authStore';
import { DEMO_USERS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import type { GlobalRole } from '@/types';

// Tüm demo kullanıcıları + ek simülasyon kullanıcılar
const ALL_USERS = [
  ...DEMO_USERS.map(d => ({
    id: d.user.id, fullName: d.user.fullName, email: d.user.email,
    studentNumber: d.user.studentNumber, status: d.user.status,
    globalRole: d.globalRole, clubRoles: d.clubRoles,
  })),
  { id:'u-010', fullName:'Selin Çelik', email:'selin.celik@bartin.edu.tr', studentNumber:'22030140099', status:'ACTIVE' as const, globalRole:null as GlobalRole, clubRoles:[] },
  { id:'u-011', fullName:'Fatma Yıldız', email:'fatma.yildiz@bartin.edu.tr', studentNumber:'23030140055', status:'SUSPENDED' as const, globalRole:null as GlobalRole, clubRoles:[] },
  { id:'u-012', fullName:'Burak Şahin', email:'burak.sahin@bartin.edu.tr', studentNumber:'21030140022', status:'ACTIVE' as const, globalRole:null as GlobalRole, clubRoles:[] },
];

const TABS = [
  { key:'users',  label:'Kullanıcı Yönetimi',  icon:'👥' },
  { key:'roles',  label:'Global Rol Atama',     icon:'🔑' },
  { key:'system', label:'Sistem Ayarları',      icon:'⚙️' },
];

// ── Kullanıcı Yönetimi ──────────────────────────────────────
const UsersTab = () => {
  const [search, setSearch]     = useState('');
  const [users, setUsers]       = useState(ALL_USERS);
  const [loading, setLoading]   = useState<string|null>(null);
  const [showNew, setShowNew]   = useState(false);

  const filtered = users.filter(u =>
    !search ||
    u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.studentNumber.includes(search)
  );

  const toggleSuspend = async (id: string, currentStatus: string) => {
    setLoading(id);
    await new Promise(r => setTimeout(r, 600));
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u
    ));
    setLoading(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="İsim, e-posta veya öğrenci no ara..."
          className="max-w-xs"
          leftIcon={<svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10.5 10.5L14 14" strokeLinecap="round"/></svg>}/>
        <span className="text-xs text-surface-400">{filtered.length} kullanıcı</span>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-100 bg-surface-50">
              {['Kullanıcı','Öğrenci No','Global Rol','Durum','İşlemler'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-surface-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-surface-50 hover:bg-surface-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={u.fullName} size="sm"/>
                    <div>
                      <p className="text-xs font-display font-semibold text-surface-900">{u.fullName}</p>
                      <p className="text-[10px] text-surface-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-surface-600">{u.studentNumber}</td>
                <td className="px-4 py-3">
                  {u.globalRole ? <RoleBadge role={u.globalRole} size="sm"/> : <span className="text-xs text-surface-400">—</span>}
                </td>
                <td className="px-4 py-3">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium',
                    u.status==='ACTIVE'?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600')}>
                    {u.status==='ACTIVE'?'Aktif':'Askıda'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button
                      variant={u.status==='ACTIVE'?'danger':'secondary'} size="xs"
                      loading={loading===u.id}
                      onClick={() => toggleSuspend(u.id, u.status)}>
                      {u.status==='ACTIVE'?'Askıya Al':'Aktifleştir'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Global Rol Atama ────────────────────────────────────────
const RolesTab = () => {
  const [users, setUsers]     = useState(ALL_USERS);
  const [loading, setLoading] = useState<string|null>(null);
  const [modal, setModal]     = useState<typeof ALL_USERS[0]|null>(null);
  const [newRole, setNewRole] = useState<GlobalRole>(null);

  const assignRole = async () => {
    if (!modal) return;
    setLoading(modal.id);
    await new Promise(r => setTimeout(r, 700));
    setUsers(prev => prev.map(u => u.id===modal.id ? {...u, globalRole:newRole} : u));
    setLoading(null);
    setModal(null);
  };

  return (
    <div>
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-5">
        <p className="text-xs text-amber-800">
          ⚠ Global roller tüm sistem genelinde geçerlidir. SKS Yöneticisi tüm kulüpleri görebilir; Süper Admin tüm işlemleri yapabilir.
          {/* PDF Bölüm 5.2 Identity Modülü: POST /api/v1/roles/global */}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {[
          { role:'SKS_MANAGER' as const, label:'SKS Yöneticisi', desc:'Kulüp denetimi, raporlar, kulüp askıya alma', color:'bg-rose-100 text-rose-700' },
          { role:'SUPER_ADMIN' as const, label:'Süper Admin', desc:'Tüm sistem, kulüp oluşturma, global rol atama', color:'bg-slate-800 text-white' },
        ].map(r => (
          <div key={r.role} className={cn('p-4 rounded-xl border border-surface-100 bg-white')}>
            <div className="flex items-center gap-2 mb-1">
              <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium', r.color)}>{r.label}</span>
            </div>
            <p className="text-xs text-surface-500 mt-1">{r.desc}</p>
            <p className="text-xs font-mono text-surface-400 mt-2">
              Sahip: {users.filter(u=>u.globalRole===r.role).map(u=>u.fullName).join(', ') || '—'}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-surface-100">
          <p className="text-sm font-display font-semibold text-surface-800">Kullanıcılara Rol Ata</p>
        </div>
        <div className="flex flex-col">
          {ALL_USERS.map(u => (
            <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-3 border-b border-surface-50 last:border-0 hover:bg-surface-50">
              <div className="flex items-center gap-3">
                <Avatar name={u.fullName} size="sm"/>
                <div>
                  <p className="text-xs font-display font-semibold text-surface-900">{u.fullName}</p>
                  <p className="text-[10px] text-surface-400">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {u.globalRole ? <RoleBadge role={u.globalRole} size="sm"/> : <span className="text-xs text-surface-400">Rol yok</span>}
                <Button variant="outline" size="xs" onClick={() => { setModal(u); setNewRole(u.globalRole); }}>
                  {u.globalRole ? 'Değiştir' : 'Ata'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rol atama modalı */}
      {modal && (
        <Modal open onClose={() => setModal(null)} title={`Rol Ata — ${modal.fullName}`}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-surface-600">Kullanıcıya atanacak global rolü seçin:</p>
            <div className="flex flex-col gap-2">
              {[
                { value:null,           label:'Rol yok',         desc:'Global yetki yok' },
                { value:'SKS_MANAGER',  label:'SKS Yöneticisi',  desc:'Kulüp denetimi ve raporlar' },
                { value:'SUPER_ADMIN',  label:'Süper Admin',     desc:'Tam sistem erişimi' },
              ].map(opt => (
                <button key={String(opt.value)} onClick={() => setNewRole(opt.value as GlobalRole)}
                  className={cn('flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                    newRole===opt.value?'border-brand-400 bg-brand-50':'border-surface-200 hover:border-brand-200')}>
                  <div className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                    newRole===opt.value?'border-brand-600':'border-surface-300')}>
                    {newRole===opt.value && <div className="w-2 h-2 rounded-full bg-brand-600"/>}
                  </div>
                  <div>
                    <p className="text-sm font-display font-semibold text-surface-900">{opt.label}</p>
                    <p className="text-xs text-surface-500">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" size="md" fullWidth onClick={() => setModal(null)}>İptal</Button>
              <Button variant="primary" size="md" fullWidth loading={loading===modal.id} onClick={assignRole}>Kaydet</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── Sistem Ayarları ─────────────────────────────────────────
const SystemTab = () => {
  const [settings, setSettings] = useState({
    maintenanceMode: false, emailVerificationRequired: true,
    maxClubsPerStudent: 5, eventApprovalRequired: false,
  });
  const [saving, setSaving] = useState(false);

  const toggle = (k: string) => setSettings(p => ({ ...p, [k]: !p[k as keyof typeof p] }));

  const save = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setSaving(false);
    alert('Sistem ayarları kaydedildi (demo)');
  };

  const ToggleRow = ({ label, desc, k }: { label:string; desc:string; k:string }) => (
    <div className="flex items-center justify-between py-4 border-b border-surface-100 last:border-0">
      <div className="flex-1">
        <p className="text-sm font-display font-semibold text-surface-900">{label}</p>
        <p className="text-xs text-surface-500 mt-0.5">{desc}</p>
      </div>
      <button onClick={() => toggle(k)}
        className={cn('relative w-11 h-6 rounded-full transition-colors shrink-0', settings[k as keyof typeof settings] ? 'bg-brand-600' : 'bg-surface-300')}>
        <div className={cn('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', settings[k as keyof typeof settings] ? 'translate-x-5' : 'translate-x-0.5')}/>
      </button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
        <h4 className="font-display font-semibold text-surface-900 mb-4">Sistem Parametreleri</h4>
        <ToggleRow label="Bakım Modu" desc="Aktifken öğrenciler sisteme erişemez" k="maintenanceMode"/>
        <ToggleRow label="E-posta Doğrulama Zorunlu" desc="Etkinliklere katılmak için email onayı" k="emailVerificationRequired"/>
        <ToggleRow label="Etkinlik Onay Sistemi" desc="Etkinlikler SKS onayı gerektirsin" k="eventApprovalRequired"/>
        <div className="mt-4 pt-4">
          <Button variant="primary" size="md" loading={saving} onClick={save}>Kaydet</Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-5">
        <h4 className="font-display font-semibold text-surface-900 mb-4">Sistem Durumu</h4>
        <div className="flex flex-col gap-3">
          {[
            { label:'API Sunucusu', status:'Çalışıyor', ok:true },
            { label:'PostgreSQL', status:'Bağlı (Bartın DB)', ok:true },
            { label:'Redis / BullMQ', status:'Çalışıyor', ok:true },
            { label:'Firebase Auth', status:'Aktif', ok:true },
            { label:'Email Kuyruğu', status:'3 iş bekliyor', ok:true },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between py-2 border-b border-surface-50 last:border-0">
              <span className="text-sm text-surface-700">{s.label}</span>
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', s.ok?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600')}>
                {s.ok ? '●' : '●'} {s.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Ana Admin Sayfası ───────────────────────────────────────
export const AdminPage: React.FC = () => {
  const [tab, setTab] = useState<'users'|'roles'|'system'>('users');
  const isSuperAdmin = useAuthStore(s => s.hasGlobalRole('SUPER_ADMIN'));

  if (!isSuperAdmin) {
    return (
      <DashboardLayout title="Admin Paneli">
        <EmptyState icon="🔒" title="Bu sayfaya erişim yetkiniz yok" desc="Admin paneline yalnızca Süper Admin erişebilir."/>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Admin Paneli">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">Admin Paneli</h2>
          <p className="text-sm text-surface-500 mt-0.5">Sistem yönetimi — Süper Admin</p>
        </div>
        <span className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full font-medium">⚡ Süper Admin</span>
      </div>

      <div className="flex gap-1 p-1 bg-surface-100 rounded-2xl mb-6 w-fit">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as typeof tab)}
            className={cn('px-4 py-2 rounded-xl text-sm font-display font-medium transition-all whitespace-nowrap flex items-center gap-1.5',
              tab===t.key?'bg-white shadow-sm text-surface-900':'text-surface-500 hover:text-surface-700')}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {tab==='users'  && <UsersTab/>}
      {tab==='roles'  && <RolesTab/>}
      {tab==='system' && <SystemTab/>}
    </DashboardLayout>
  );
};
