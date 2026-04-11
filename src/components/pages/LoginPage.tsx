// ============================================================
// src/components/pages/LoginPage.tsx
// 4 demo kullanıcı ile giriş — PDF Bölüm 5.5 RBAC
// ============================================================
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, Button, Input } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { DEMO_USERS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import type { DemoUser } from '@/types';

const COLOR_MAP: Record<string, string> = {
  brand:   'border-brand-200 bg-brand-50 hover:border-brand-400 hover:bg-brand-100',
  rose:    'border-rose-200 bg-rose-50 hover:border-rose-400 hover:bg-rose-100',
  slate:   'border-slate-200 bg-slate-50 hover:border-slate-400 hover:bg-slate-100',
  emerald: 'border-emerald-200 bg-emerald-50 hover:border-emerald-400 hover:bg-emerald-100',
};
const BADGE_MAP: Record<string, string> = {
  brand:   'bg-brand-600 text-white',
  rose:    'bg-rose-600 text-white',
  slate:   'bg-slate-800 text-white',
  emerald: 'bg-emerald-600 text-white',
};
const SELECTED_MAP: Record<string, string> = {
  brand:   'ring-2 ring-brand-500 border-brand-400',
  rose:    'ring-2 ring-rose-500 border-rose-400',
  slate:   'ring-2 ring-slate-500 border-slate-400',
  emerald: 'ring-2 ring-emerald-500 border-emerald-400',
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const setUser  = useAuthStore(s => s.setUser);

  const [selected, setSelected] = useState<DemoUser>(DEMO_USERS[0]);
  const [email,    setEmail]    = useState(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_USERS[0].password);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const selectDemo = (d: DemoUser) => {
    setSelected(d);
    setEmail(d.email);
    setPassword(d.password);
    setError('');
  };

  const handleLogin = async () => {
    setError('');
    if (!email.endsWith('@bartin.edu.tr')) {
      setError('Lütfen @bartin.edu.tr uzantılı kurumsal e-posta kullanın.');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    // Demo: e-posta eşleşen kullanıcıyı bul
    const match = DEMO_USERS.find(d => d.email === email);
    if (match) {
      setUser(match.user, match.globalRole, match.clubRoles);
      navigate('/dashboard');
    } else {
      setError('Bu e-posta ile kayıtlı demo kullanıcı bulunamadı.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-950 via-brand-900 to-surface-950 flex items-center justify-center p-4">
      {/* Dekoratif arka plan */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-brand-600/20 rounded-full blur-3xl"/>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-700/10 rounded-full blur-3xl"/>
      </div>

      <div className="relative w-full max-w-4xl grid lg:grid-cols-2 gap-6 items-start">

        {/* ── Sol: Demo kullanıcı seçici ── */}
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="text-white mb-2">
            <h2 className="text-xl font-display font-bold">Demo Kullanıcıları</h2>
            <p className="text-brand-300 text-sm mt-1">Bir rol seç, bilgiler otomatik dolar</p>
          </div>

          {DEMO_USERS.map(d => (
            <button
              key={d.email}
              onClick={() => selectDemo(d)}
              className={cn(
                'w-full text-left p-4 rounded-2xl border-2 transition-all duration-150',
                COLOR_MAP[d.color],
                selected.email === d.email && SELECTED_MAP[d.color]
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-display font-semibold text-surface-900 text-sm">{d.user.fullName}</span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', BADGE_MAP[d.color])}>{d.label}</span>
                  </div>
                  <p className="text-xs text-surface-600 mb-2">{d.description}</p>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-surface-500">
                      <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-surface-700">{d.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-surface-500">
                      <span className="text-surface-400">Şifre:</span>
                      <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-surface-700">{d.password}</span>
                    </div>
                  </div>
                </div>
                {selected.email === d.email && (
                  <div className="w-5 h-5 rounded-full bg-brand-600 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* ── Sağ: Giriş formu ── */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 animate-scale-in">
          <div className="flex flex-col items-center mb-8">
            <Logo size="lg"/>
            <p className="text-surface-500 text-sm mt-2 text-center">Bartın Üniversitesi · Öğrenci Girişi</p>
          </div>

          <div className="flex flex-col gap-4">
            <Input
              label="Kurumsal E-posta"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="isim@bartin.edu.tr"
              hint="@bartin.edu.tr uzantılı e-posta zorunludur"
              leftIcon={<svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 5 7-5" strokeLinecap="round"/></svg>}
            />
            <Input
              label="Şifre"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              error={error}
              leftIcon={<svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="7" width="10" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2" strokeLinecap="round"/><circle cx="8" cy="11" r="1" fill="currentColor"/></svg>}
            />

            <Button
              variant="primary" size="lg" fullWidth
              loading={loading}
              onClick={handleLogin}
              className="mt-1"
            >
              Giriş Yap
            </Button>
          </div>

          <div className="mt-5 p-3 bg-brand-50 rounded-xl border border-brand-100 text-center">
            <p className="text-xs text-brand-700">
              Soldaki <strong>demo kartlardan</strong> birini seç — bilgiler otomatik girer
            </p>
          </div>

          {/* Aktif seçili kullanıcı özeti */}
          {selected && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-surface-50 rounded-xl border border-surface-100">
              <div className={cn('w-2 h-2 rounded-full shrink-0', {brand:'bg-brand-500', rose:'bg-rose-500', slate:'bg-slate-500', emerald:'bg-emerald-500'}[selected.color])}/>
              <p className="text-xs text-surface-600">
                Seçili: <strong className="text-surface-900">{selected.user.fullName}</strong> ({selected.label})
              </p>
            </div>
          )}

          <p className="text-center text-xs text-surface-400 mt-3">
            Hesabın yok mu?{' '}
            <Link to="/register" className="text-brand-600 hover:underline">Kayıt ol</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
