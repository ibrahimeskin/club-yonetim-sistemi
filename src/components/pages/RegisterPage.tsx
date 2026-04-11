// ============================================================
// src/components/pages/RegisterPage.tsx
// PDF Bölüm 2.2 Use Case: Kaydol (email doğrulama)
// Akış: RegisterUserDTO → @bartin.edu.tr regex → Firebase createUser
//       → Outbox: USER_REGISTERED → BullMQ: sendVerificationEmail
// ============================================================
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, Button, Input } from '@/components/atoms';
import { cn } from '@/lib/utils';

type Step = 'form' | 'verify';

const MailIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 5 7-5" strokeLinecap="round"/></svg>;
const IdIcon    = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="1" y="3" width="14" height="10" rx="2"/><circle cx="5.5" cy="8" r="1.5"/><path d="M9 7h4M9 9.5h3" strokeLinecap="round"/></svg>;
const LockIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="7" width="10" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2" strokeLinecap="round"/><circle cx="8" cy="11" r="1" fill="currentColor"/></svg>;
const UserIcon  = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="8" cy="5.5" r="3"/><path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" strokeLinecap="round"/></svg>;

// PDF Bölüm 6.2 — @bartin.edu.tr regex kontrolü (RegisterUserDTO)
const BARTIN_REGEX = /^[a-z0-9._%+-]+@bartin\.edu\.tr$/i;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep]       = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [form, setForm]       = useState({
    fullName: '', studentNumber: '', email: '', password: '', confirmPassword: '',
  });

  const set = (k: string, v: string) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(p => ({ ...p, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim())          e.fullName       = 'Ad soyad zorunludur.';
    if (!form.studentNumber.trim())     e.studentNumber  = 'Öğrenci numarası zorunludur.';
    if (!BARTIN_REGEX.test(form.email)) e.email          = 'Lütfen @bartin.edu.tr uzantılı kurumsal e-posta kullanın.';
    if (form.password.length < 8)       e.password       = 'Şifre en az 8 karakter olmalıdır.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Şifreler eşleşmiyor.';
    return e;
  };

  const handleRegister = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    // Gerçek projede: Firebase createUser() → POST /api/v1/auth/register
    // Outbox kaydı: USER_REGISTERED → BullMQ worker → sendVerificationEmail
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    setStep('verify');
  };

  const handleResend = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    alert('Doğrulama e-postası tekrar gönderildi (demo).');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-950 via-brand-900 to-surface-950 flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-brand-600/20 rounded-full blur-3xl"/>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-700/10 rounded-full blur-3xl"/>
      </div>

      <div className="relative w-full max-w-md">
        {step === 'form' ? (
          <div className="bg-white rounded-3xl shadow-2xl p-8 animate-scale-in">
            <div className="flex flex-col items-center mb-7">
              <Logo size="lg"/>
              <p className="text-surface-500 text-sm mt-2">Bartın Üniversitesi · Öğrenci Kaydı</p>
            </div>

            <div className="flex flex-col gap-4">
              <Input
                label="Ad Soyad" value={form.fullName}
                onChange={e => set('fullName', e.target.value)}
                placeholder="Ayşe Kaya" error={errors.fullName}
                leftIcon={<UserIcon/>}
              />
              <Input
                label="Öğrenci Numarası" value={form.studentNumber}
                onChange={e => set('studentNumber', e.target.value)}
                placeholder="21030140001" error={errors.studentNumber}
                leftIcon={<IdIcon/>}
              />
              <Input
                label="Kurumsal E-posta" type="email" value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="isim@bartin.edu.tr" error={errors.email}
                hint="Yalnızca @bartin.edu.tr uzantılı e-postalar kabul edilir"
                leftIcon={<MailIcon/>}
              />
              <Input
                label="Şifre" type="password" value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="En az 8 karakter" error={errors.password}
                leftIcon={<LockIcon/>}
              />
              <Input
                label="Şifre Tekrar" type="password" value={form.confirmPassword}
                onChange={e => set('confirmPassword', e.target.value)}
                placeholder="Şifreyi tekrar girin" error={errors.confirmPassword}
                leftIcon={<LockIcon/>}
              />

              {/* PDF: Domain kısıtlaması bilgisi */}
              <div className="p-3 bg-brand-50 border border-brand-100 rounded-xl">
                <p className="text-xs text-brand-700">
                  📧 Kayıt sonrası <strong>{form.email || 'e-posta adresinize'}</strong> doğrulama bağlantısı gönderilecektir.
                  Doğrulama tamamlanmadan etkinliklere katılamazsınız.
                </p>
              </div>

              <Button variant="primary" size="lg" fullWidth loading={loading} onClick={handleRegister} className="mt-1">
                Kayıt Ol
              </Button>
            </div>

            <p className="text-center text-xs text-surface-400 mt-5">
              Zaten hesabın var mı?{' '}
              <Link to="/login" className="text-brand-600 hover:underline">Giriş yap</Link>
            </p>
          </div>
        ) : (
          /* ── E-posta Doğrulama Ekranı ── */
          <div className="bg-white rounded-3xl shadow-2xl p-8 animate-scale-in text-center">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-brand-600" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="6" width="28" height="20" rx="4"/>
                <path d="M2 10l14 10 14-10" strokeLinecap="round"/>
              </svg>
            </div>

            <h2 className="text-xl font-display font-bold text-surface-900 mb-2">E-postanı doğrula</h2>
            <p className="text-sm text-surface-500 mb-1">Doğrulama bağlantısı gönderildi:</p>
            <p className="text-sm font-display font-semibold text-brand-600 mb-5">{form.email}</p>

            <div className="p-4 bg-surface-50 border border-surface-100 rounded-xl text-left mb-5">
              <p className="text-xs text-surface-600 font-display font-semibold mb-2">Sonraki adımlar:</p>
              {[
                'E-posta kutunu kontrol et',
                'Doğrulama bağlantısına tıkla',
                'Giriş yaparak sistemi kullanmaya başla',
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-surface-600 mb-1">
                  <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold shrink-0">{i+1}</span>
                  {s}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <Button variant="primary" size="md" fullWidth onClick={() => navigate('/login')}>
                Giriş Sayfasına Git
              </Button>
              <Button variant="ghost" size="sm" fullWidth loading={loading} onClick={handleResend}>
                E-postayı tekrar gönder
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
