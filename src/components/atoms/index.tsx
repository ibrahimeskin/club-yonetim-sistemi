// ============================================================
// src/components/atoms/index.tsx — Button, Input, Avatar, Logo, Spinner, Badge
// ============================================================
import React from 'react';
import { cn, getInitials, avatarColor } from '@/lib/utils';

// ─── BUTTON ─────────────────────────────────────────────────
type BtnVariant = 'primary'|'secondary'|'danger'|'ghost'|'outline';
type BtnSize = 'xs'|'sm'|'md'|'lg';

const BV: Record<BtnVariant,string> = {
  primary:   'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm',
  secondary: 'bg-surface-100 text-surface-800 hover:bg-surface-200 border border-surface-200',
  danger:    'bg-red-600 text-white hover:bg-red-700',
  ghost:     'text-surface-600 hover:bg-surface-100',
  outline:   'border border-brand-300 text-brand-600 hover:bg-brand-50',
};
const BS: Record<BtnSize,string> = {
  xs:'h-7 px-2.5 text-xs gap-1',
  sm:'h-8 px-3 text-xs gap-1.5',
  md:'h-10 px-4 text-sm gap-2',
  lg:'h-12 px-6 text-base gap-2',
};

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant; size?: BtnSize; loading?: boolean;
  leftIcon?: React.ReactNode; rightIcon?: React.ReactNode; fullWidth?: boolean;
}
export const Button = React.forwardRef<HTMLButtonElement,BtnProps>(
  ({ variant='primary', size='md', loading, leftIcon, rightIcon, fullWidth, children, className, disabled, ...p }, ref) => (
    <button ref={ref} disabled={disabled||loading}
      className={cn(
        'inline-flex items-center justify-center font-display font-medium rounded-xl',
        'transition-all duration-150 cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-1',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        BV[variant], BS[size], fullWidth&&'w-full', className
      )} {...p}>
      {loading ? (
        <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg><span>Yükleniyor...</span></>
      ) : (
        <>{leftIcon&&<span className="shrink-0">{leftIcon}</span>}{children}{rightIcon&&<span className="shrink-0">{rightIcon}</span>}</>
      )}
    </button>
  )
);
Button.displayName = 'Button';

// ─── INPUT ─────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; hint?: string;
  leftIcon?: React.ReactNode; rightIcon?: React.ReactNode;
}
export const Input = React.forwardRef<HTMLInputElement,InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, id, ...p }, ref) => {
    const iid = id || label?.toLowerCase().replace(/\s+/g,'-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && <label htmlFor={iid} className="text-sm font-display font-medium text-surface-700">{label}</label>}
        <div className="relative flex items-center">
          {leftIcon && <span className="absolute left-3 text-surface-400 pointer-events-none">{leftIcon}</span>}
          <input ref={ref} id={iid}
            className={cn(
              'w-full h-10 rounded-xl border bg-white font-body text-sm text-surface-900',
              'transition-all outline-none placeholder:text-surface-400',
              'focus:ring-2 focus:ring-brand-400 focus:border-brand-400',
              error ? 'border-red-400' : 'border-surface-200 hover:border-surface-300',
              leftIcon?'pl-10':'pl-3.5', rightIcon?'pr-10':'pr-3.5',
              'disabled:bg-surface-50 disabled:text-surface-400',
              className
            )} {...p}/>
          {rightIcon && <span className="absolute right-3 text-surface-400">{rightIcon}</span>}
        </div>
        {error && <p className="text-xs text-red-600 flex items-center gap-1">⚠ {error}</p>}
        {hint && !error && <p className="text-xs text-surface-500">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

// ─── TEXTAREA ──────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string; error?: string;
}
export const Textarea = React.forwardRef<HTMLTextAreaElement,TextareaProps>(
  ({ label, error, className, id, ...p }, ref) => {
    const iid = id || label?.toLowerCase().replace(/\s+/g,'-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && <label htmlFor={iid} className="text-sm font-display font-medium text-surface-700">{label}</label>}
        <textarea ref={ref} id={iid}
          className={cn(
            'w-full rounded-xl border bg-white font-body text-sm text-surface-900 p-3',
            'transition-all outline-none placeholder:text-surface-400 resize-none',
            'focus:ring-2 focus:ring-brand-400 focus:border-brand-400',
            error ? 'border-red-400' : 'border-surface-200 hover:border-surface-300',
            className
          )} {...p}/>
        {error && <p className="text-xs text-red-600">⚠ {error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

// ─── AVATAR ────────────────────────────────────────────────
const AV = { xs:'w-6 h-6 text-xs', sm:'w-8 h-8 text-sm', md:'w-10 h-10 text-sm', lg:'w-12 h-12 text-base', xl:'w-16 h-16 text-lg' };
interface AvatarProps { name:string; imageUrl?:string; size?:keyof typeof AV; className?:string; }
export const Avatar: React.FC<AvatarProps> = ({ name, imageUrl, size='md', className }) =>
  imageUrl
    ? <img src={imageUrl} alt={name} className={cn('rounded-full object-cover ring-2 ring-white', AV[size], className)}/>
    : <div className={cn('rounded-full flex items-center justify-center font-display font-semibold shrink-0', AV[size], avatarColor(name), className)}>{getInitials(name)}</div>;

// ─── SPINNER ──────────────────────────────────────────────
export const Spinner = ({ size='md', className }: { size?:'sm'|'md'|'lg'; className?:string }) => (
  <svg className={cn('animate-spin text-brand-600', {sm:'w-4 h-4',md:'w-6 h-6',lg:'w-10 h-10'}[size], className)} viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
  </svg>
);

// ─── LOGO ─────────────────────────────────────────────────
export const Logo = ({ size='md', className }: { size?:'sm'|'md'|'lg'; className?:string }) => {
  const s = {sm:28,md:36,lg:48}[size];
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#1a45e8"/>
        <circle cx="18" cy="24" r="9" stroke="white" strokeWidth="2.5" fill="none" opacity="0.75"/>
        <circle cx="30" cy="24" r="9" stroke="white" strokeWidth="2.5" fill="none" opacity="0.75"/>
        <circle cx="24" cy="24" r="3.5" fill="white"/>
      </svg>
      <div>
        <div className={cn('font-display font-bold text-surface-900 leading-none', {sm:'text-base',md:'text-xl',lg:'text-2xl'}[size])}>
          Club<span className="text-brand-600">MS</span>
        </div>
        {size !== 'sm' && <div className="text-xs text-surface-500 font-body">Kulüp Yönetim Sistemi</div>}
      </div>
    </div>
  );
};

// ─── EMPTY STATE ──────────────────────────────────────────
export const EmptyState = ({ icon, title, desc }: { icon:string; title:string; desc?:string }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="text-5xl mb-3">{icon}</div>
    <p className="font-display font-semibold text-surface-700">{title}</p>
    {desc && <p className="text-sm text-surface-500 mt-1 max-w-xs">{desc}</p>}
  </div>
);
