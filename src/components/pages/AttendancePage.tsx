// ============================================================
// src/components/pages/AttendancePage.tsx
// PDF Bölüm 5.3 Strategy Pattern — QR / GPS / Manuel yoklama
// Endpoint: POST /api/v1/events/:id/checkin/qr
//           POST /api/v1/events/:id/checkin/geo
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { Button, EmptyState } from '@/components/atoms';
import { StatusChip } from '@/components/molecules';
import { useAuthStore } from '@/store/authStore';
import { MOCK_EVENTS, MOCK_MEMBERSHIPS } from '@/lib/mockData';
import { cn, formatDateShort, formatTime } from '@/lib/utils';
import type { Event, CheckInMethod } from '@/types';

// ── İkonlar ────────────────────────────────────────────────
const QrIcon  = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><path d="M11 11h2M14 11h5M11 14v2M11 17h2M14 14h2M17 14v5M17 17h2" strokeLinecap="round"/></svg>;
const GpsIcon = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="10" r="3"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2" strokeLinecap="round"/><circle cx="10" cy="10" r="7" strokeDasharray="2 2"/></svg>;
const ManIcon = () => <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 7h12M4 10h8M4 13h5" strokeLinecap="round"/><rect x="2" y="3" width="16" height="14" rx="2"/></svg>;
const CheckBig= () => <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="20" cy="20" r="18"/><path d="M12 20l6 6 10-12" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const LocIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 1.5a4.5 4.5 0 014.5 4.5c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 018 1.5z"/><circle cx="8" cy="6" r="1.5"/></svg>;
const UsersIcon=() => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6" cy="5" r="2.5"/><path d="M1 13.5c0-2.5 2.2-4 5-4s5 1.5 5 4" strokeLinecap="round"/><path d="M11 4a2.5 2.5 0 010 5M15 13.5c0-2-1.5-3.2-4-3.5" strokeLinecap="round"/></svg>;

// ── QR Simülatörü ─────────────────────────────────────────
// Gerçek projede: TOTP tabanlı QR (PDF Bölüm 5.3 QrCheckInStrategy)
const QR_DIGITS = ['1','4','7','2','8','5'];
const QrDisplay = ({ eventId, onExpire }: { eventId: string; onExpire: () => void }) => {
  const [secs, setSecs] = useState(60);
  const code = QR_DIGITS.map((d, i) => String((parseInt(d) + eventId.charCodeAt(i % eventId.length)) % 10)).join('');

  useEffect(() => {
    const t = setInterval(() => setSecs(s => {
      if (s <= 1) { clearInterval(t); onExpire(); return 60; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [onExpire]);

  const pct = (secs / 60) * 100;
  const color = secs > 30 ? '#1D9E75' : secs > 15 ? '#EF9F27' : '#E24B4A';

  return (
    <div className="flex flex-col items-center gap-6 p-6">
      {/* QR SVG simülatörü */}
      <div className="bg-white border-2 border-surface-200 rounded-2xl p-4 shadow-card">
        <svg width="200" height="200" viewBox="0 0 200 200">
          {/* QR deseni — gerçek projede TOTP token ile üretilir */}
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => {
              const v = (parseInt(code[(r + c) % 6]) + r * c) % 3;
              return v === 0 ? (
                <rect key={`${r}-${c}`} x={c * 18 + 10} y={r * 18 + 10} width="14" height="14" rx="2" fill="#111420"/>
              ) : null;
            })
          )}
          {/* Köşe kareleri */}
          {[[10,10],[136,10],[10,136]].map(([x,y],i) => (
            <g key={i}>
              <rect x={x} y={y} width="42" height="42" rx="4" fill="#111420"/>
              <rect x={x+6} y={y+6} width="30" height="30" rx="2" fill="white"/>
              <rect x={x+12} y={y+12} width="18" height="18" rx="2" fill="#111420"/>
            </g>
          ))}
          {/* Kod metni */}
          <text x="100" y="188" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#6b7fa0" letterSpacing="3">{code}</text>
        </svg>
      </div>

      {/* Süre göstergesi */}
      <div className="flex flex-col items-center gap-2 w-full max-w-xs">
        <div className="flex items-center justify-between w-full">
          <span className="text-xs text-surface-500">Geçerlilik süresi</span>
          <span className="text-sm font-display font-bold tabular-nums" style={{ color }}>{secs}s</span>
        </div>
        <div className="w-full h-2 bg-surface-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000" style={{ width:`${pct}%`, backgroundColor: color }}/>
        </div>
        <p className="text-xs text-surface-400 text-center">
          QR kod her 60 saniyede yenilenir (TOTP tabanlı)
        </p>
      </div>

      {/* Katılımcı listesi simülasyonu */}
      <div className="w-full max-w-xs bg-surface-50 rounded-xl border border-surface-100 p-3">
        <p className="text-xs font-display font-semibold text-surface-600 mb-2">Son taramalar</p>
        {[
          { name:'Emre Yılmaz', time:'14:03', method:'QR' },
          { name:'Selin Çelik', time:'14:02', method:'QR' },
          { name:'Burak Şahin', time:'13:58', method:'Manuel' },
        ].map((r, i) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-surface-100 last:border-0">
            <div>
              <p className="text-xs font-medium text-surface-800">{r.name}</p>
              <p className="text-[10px] text-surface-400">{r.time}</p>
            </div>
            <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', r.method==='QR'?'bg-brand-50 text-brand-600':'bg-surface-100 text-surface-500')}>{r.method}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── GPS Yoklama ─────────────────────────────────────────────
// PDF Bölüm 5.3 GeofenceCheckInStrategy — Haversine formula, 100m radius
const GpsCheckin = ({ event, onSuccess }: { event: Event; onSuccess: () => void }) => {
  const [status, setStatus] = useState<'idle'|'locating'|'inRange'|'outRange'|'done'>('idle');
  const [coords, setCoords] = useState<{lat:number;lng:number}|null>(null);
  const [distance, setDistance] = useState<number|null>(null);

  // Haversine formülü — PDF Bölüm 5.3
  const haversine = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371;
    const dLat = (lat2-lat1) * Math.PI/180;
    const dLng = (lng2-lng1) * Math.PI/180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 1000; // metre
  };

  const locate = () => {
    setStatus('locating');
    // Demo: Küre Dağları koordinatlarına yakın rastgele konum simüle et
    setTimeout(() => {
      const lat = (event.latitude ?? 41.7833) + (Math.random() - 0.5) * 0.002;
      const lng = (event.longitude ?? 32.5833) + (Math.random() - 0.5) * 0.002;
      const dist = haversine(lat, lng, event.latitude ?? 41.7833, event.longitude ?? 32.5833);
      setCoords({ lat, lng });
      setDistance(Math.round(dist));
      setStatus(dist <= 100 ? 'inRange' : 'outRange');
    }, 1500);
  };

  const checkin = async () => {
    setStatus('locating');
    await new Promise(r => setTimeout(r, 800));
    setStatus('done');
    setTimeout(onSuccess, 1000);
  };

  return (
    <div className="flex flex-col items-center gap-5 p-6">
      {/* Harita temsili */}
      <div className="relative w-48 h-48 bg-surface-100 rounded-2xl overflow-hidden border border-surface-200">
        {/* Izgaralar */}
        {Array.from({length:6},(_,i) => (
          <React.Fragment key={i}>
            <div className="absolute w-full h-px bg-surface-200" style={{top:`${i*20+10}%`}}/>
            <div className="absolute h-full w-px bg-surface-200" style={{left:`${i*20+10}%`}}/>
          </React.Fragment>
        ))}
        {/* Etkinlik noktası */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-5 h-5 bg-brand-600 rounded-full ring-4 ring-brand-200 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"/>
          </div>
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-brand-700">Etkinlik</div>
        </div>
        {/* 100m radius çemberi */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-dashed border-brand-300 opacity-60"/>
        {/* Kullanıcı konumu */}
        {coords && (
          <div className="absolute w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-emerald-200"
            style={{ top:`${50 + (coords.lat - (event.latitude??41.7833)) * 8000}%`, left:`${50 + (coords.lng - (event.longitude??32.5833)) * 6000}%`, transform:'translate(-50%,-50%)' }}>
          </div>
        )}
        {/* 100m label */}
        <div className="absolute bottom-2 right-2 text-[10px] text-surface-400">100m yarıçap</div>
      </div>

      {/* Durum mesajları */}
      {status === 'idle' && (
        <div className="text-center">
          <p className="text-sm font-display font-medium text-surface-700 mb-1">GPS ile Yoklama</p>
          <p className="text-xs text-surface-500 mb-4">Etkinlik alanında olup olmadığın doğrulanacak (100m yarıçap)</p>
          <Button variant="primary" size="md" onClick={locate} leftIcon={<GpsIcon/>}>Konumumu Bul</Button>
        </div>
      )}
      {status === 'locating' && (
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" style={{borderWidth:3}}/>
          <p className="text-sm text-surface-600">Konum alınıyor...</p>
        </div>
      )}
      {status === 'inRange' && coords && (
        <div className="text-center">
          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-2">
            <svg className="w-6 h-6 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12l4 4 10-10" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <p className="text-sm font-display font-semibold text-emerald-700 mb-0.5">Etkinlik alanındasın!</p>
          <p className="text-xs text-surface-500 mb-1">Mesafe: <strong>{distance}m</strong> (limit: 100m)</p>
          <p className="text-xs text-surface-400 mb-4">{coords.lat.toFixed(5)}°N, {coords.lng.toFixed(5)}°E</p>
          <Button variant="primary" size="md" onClick={checkin}>Yoklamayı Tamamla</Button>
        </div>
      )}
      {status === 'outRange' && (
        <div className="text-center">
          <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-2">
            <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round"/></svg>
          </div>
          <p className="text-sm font-display font-semibold text-red-600 mb-0.5">Kapsama alanı dışındasın</p>
          <p className="text-xs text-surface-500 mb-4">Mesafe: <strong>{distance}m</strong> (limit: 100m). Etkinlik alanına yaklaş.</p>
          <Button variant="secondary" size="md" onClick={locate}>Tekrar Dene</Button>
        </div>
      )}
      {status === 'done' && (
        <div className="text-center">
          <div className="text-emerald-600 flex justify-center mb-2"><CheckBig/></div>
          <p className="text-sm font-display font-semibold text-emerald-700">GPS yoklama başarılı!</p>
        </div>
      )}
    </div>
  );
};

// ── Manuel Yoklama ──────────────────────────────────────────
const ManualCheckin = ({ event, onSuccess }: { event:Event; onSuccess:()=>void }) => {
  const [studentNo, setStudentNo] = useState('');
  const [loading, setLoading]    = useState(false);
  const [done, setDone]          = useState(false);
  const [error, setError]        = useState('');

  const members = MOCK_MEMBERSHIPS.filter(m => m.clubId === event.clubId);

  const handle = async () => {
    if (!studentNo.trim()) { setError('Öğrenci numarası gerekli.'); return; }
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    setLoading(false);
    setDone(true);
    setTimeout(onSuccess, 1000);
  };

  return (
    <div className="p-5 flex flex-col gap-4">
      <p className="text-sm text-surface-600">Öğrenci numarasını girerek manuel yoklama yapın.</p>

      {/* Üye listesi kısa gösterimi */}
      <div className="bg-surface-50 rounded-xl border border-surface-100 p-3">
        <p className="text-xs font-display font-semibold text-surface-500 mb-2">Kayıtlı üyeler ({members.length})</p>
        <div className="flex flex-col gap-1">
          {members.slice(0,4).map(m => (
            <button key={m.id} onClick={() => setStudentNo(m.user?.studentNumber ?? '')}
              className="flex items-center gap-2 text-xs text-surface-700 hover:text-brand-600 text-left py-0.5 transition-colors">
              <span className="w-4 h-4 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 text-[9px] font-bold shrink-0">
                {m.user?.fullName?.[0]}
              </span>
              {m.user?.fullName} — <span className="font-mono">{m.user?.studentNumber}</span>
            </button>
          ))}
        </div>
      </div>

      {done ? (
        <div className="text-center py-4">
          <div className="text-emerald-600 flex justify-center mb-2"><CheckBig/></div>
          <p className="text-sm font-display font-semibold text-emerald-700">Manuel yoklama kaydedildi!</p>
          <p className="text-xs text-surface-500 mt-1">Öğrenci No: {studentNo}</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <input value={studentNo} onChange={e => { setStudentNo(e.target.value); setError(''); }}
              placeholder="Öğrenci numarası (örn. 22030140088)"
              className={cn('flex-1 h-10 rounded-xl border px-3.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-400',
                error ? 'border-red-400' : 'border-surface-200')}/>
            <Button variant="primary" size="md" loading={loading} onClick={handle}>Kaydet</Button>
          </div>
          {error && <p className="text-xs text-red-600">⚠ {error}</p>}
        </>
      )}
    </div>
  );
};

// ── Ana Sayfa ─────────────────────────────────────────────
export const AttendancePage: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<Event|null>(null);
  const [method, setMethod]               = useState<CheckInMethod>('QR');
  const [successEvent, setSuccessEvent]   = useState<string|null>(null);

  const user           = useAuthStore(s => s.user);
  const isAnyPresident = useAuthStore(s => s.isAnyPresident());
  const isGlobal       = useAuthStore(s => s.globalRole !== null);
  const canTakeAtt     = isAnyPresident || isGlobal;

  // Başkanın kulüplerinin aktif etkinlikleri
  const presidentClubIds = useAuthStore(s => s.clubRoles.filter(r => r.role==='PRESIDENT').map(r => r.clubId));
  const myEvents = isGlobal
    ? MOCK_EVENTS.filter(e => e.status === 'PUBLISHED')
    : MOCK_EVENTS.filter(e => e.status === 'PUBLISHED' && presidentClubIds.includes(e.clubId));

  const handleSuccess = (eventId: string) => {
    setSuccessEvent(eventId);
    setTimeout(() => setSuccessEvent(null), 3000);
  };

  const METHODS: { key: CheckInMethod; label: string; icon: React.ReactNode; desc: string }[] = [
    { key:'QR',       label:'QR Kod',  icon:<QrIcon/>,  desc:'Öğrenci QR kodu okutarak katılım sağlar' },
    { key:'GEOFENCE', label:'GPS',     icon:<GpsIcon/>, desc:'Öğrencinin etkinlik alanında olduğu doğrulanır (100m)' },
    { key:'MANUAL',   label:'Manuel',  icon:<ManIcon/>, desc:'Öğrenci numarasını elle girerek yoklama yapın' },
  ];

  if (!canTakeAtt) {
    return (
      <DashboardLayout title="Yoklama">
        <EmptyState icon="🔒" title="Bu sayfaya erişim yetkiniz yok" desc="Yoklama almak için kulüp başkanı olmanız gerekmektedir."/>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Yoklama">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-surface-900">Yoklama Al</h2>
          <p className="text-sm text-surface-500 mt-0.5">QR kod, GPS veya manuel yöntemle katılım kaydedin</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Sol: Etkinlik seçimi ── */}
        <div className="lg:col-span-1">
          <h3 className="text-sm font-display font-semibold text-surface-700 mb-3">Etkinlik Seç</h3>
          {myEvents.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-card border border-surface-100 p-6 text-center">
              <p className="text-sm text-surface-500">Aktif etkinlik bulunamadı.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {myEvents.map(event => (
                <button key={event.id} onClick={() => { setSelectedEvent(event); setSuccessEvent(null); }}
                  className={cn(
                    'w-full text-left p-4 rounded-2xl border transition-all',
                    selectedEvent?.id === event.id
                      ? 'border-brand-400 bg-brand-50 shadow-sm'
                      : 'border-surface-100 bg-white hover:border-brand-200 shadow-card'
                  )}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-display font-semibold text-surface-900 leading-tight">{event.title}</p>
                    {successEvent === event.id && (
                      <span className="text-xs bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full shrink-0">✓ Kaydedildi</span>
                    )}
                  </div>
                  <p className="text-xs text-surface-500 mb-2">{event.clubName}</p>
                  <div className="flex items-center gap-3 text-xs text-surface-400">
                    <span className="flex items-center gap-1"><LocIcon/>{event.location.split(',')[0]}</span>
                    <span className="flex items-center gap-1"><UsersIcon/>{event.currentAttendees}/{event.capacity}</span>
                  </div>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {event.latitude && <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full">GPS aktif</span>}
                    <span className="text-[10px] bg-brand-50 text-brand-600 px-1.5 py-0.5 rounded-full">QR aktif</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Sağ: Yoklama paneli ── */}
        <div className="lg:col-span-2">
          {!selectedEvent ? (
            <div className="bg-white rounded-2xl shadow-card border border-surface-100 flex flex-col items-center justify-center py-20">
              <div className="text-5xl mb-3">📋</div>
              <p className="font-display font-semibold text-surface-600">Bir etkinlik seçin</p>
              <p className="text-sm text-surface-400 mt-1">Sol taraftan etkinlik seçerek yoklama alabilirsiniz</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
              {/* Etkinlik başlığı */}
              <div className="p-5 border-b border-surface-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-surface-400 mb-0.5">{selectedEvent.clubName}</p>
                    <h3 className="font-display font-semibold text-surface-900">{selectedEvent.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-surface-500">
                      <span>{formatDateShort(selectedEvent.startTime)} · {formatTime(selectedEvent.startTime)}</span>
                      <span>{selectedEvent.currentAttendees}/{selectedEvent.capacity} katılımcı</span>
                    </div>
                  </div>
                  <StatusChip status={selectedEvent.status} size="sm"/>
                </div>
              </div>

              {/* Yöntem seçici — PDF Bölüm 5.3 Strategy Pattern */}
              <div className="p-4 border-b border-surface-100">
                <p className="text-xs font-display font-semibold text-surface-500 mb-3 uppercase tracking-wide">Yoklama Yöntemi</p>
                <div className="grid grid-cols-3 gap-2">
                  {METHODS.map(m => (
                    <button key={m.key} onClick={() => setMethod(m.key)}
                      className={cn(
                        'flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center',
                        method === m.key
                          ? 'border-brand-400 bg-brand-50 text-brand-700'
                          : 'border-surface-200 text-surface-600 hover:border-brand-200'
                      )}>
                      {m.icon}
                      <span className="text-xs font-display font-semibold">{m.label}</span>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-surface-400 mt-2 text-center">
                  {METHODS.find(m => m.key === method)?.desc}
                </p>
              </div>

              {/* Yoklama içeriği */}
              {method === 'QR' && (
                <QrDisplay eventId={selectedEvent.id} onExpire={() => {}}/>
              )}
              {method === 'GEOFENCE' && selectedEvent.latitude ? (
                <GpsCheckin event={selectedEvent} onSuccess={() => handleSuccess(selectedEvent.id)}/>
              ) : method === 'GEOFENCE' ? (
                <div className="p-6 text-center">
                  <div className="text-3xl mb-2">📍</div>
                  <p className="text-sm font-display font-semibold text-surface-700">GPS yoklama aktif değil</p>
                  <p className="text-xs text-surface-400 mt-1">Bu etkinlik için GPS koordinatı tanımlanmamış.</p>
                </div>
              ) : null}
              {method === 'MANUAL' && (
                <ManualCheckin event={selectedEvent} onSuccess={() => handleSuccess(selectedEvent.id)}/>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
