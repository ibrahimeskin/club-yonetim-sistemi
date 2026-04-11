import { clsx, type ClassValue } from 'clsx';

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' });
export const formatDateShort = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day:'numeric', month:'short' });
export const formatTime = (d: string) => new Date(d).toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' });
export const formatDateTime = (d: string) => `${formatDateShort(d)} · ${formatTime(d)}`;

export const occupancy = (cur: number, cap: number) => cap === 0 ? 0 : Math.round((cur / cap) * 100);

export const getInitials = (name: string) =>
  name.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase();

const AVATAR_COLORS = [
  'bg-brand-100 text-brand-700',
  'bg-purple-100 text-purple-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-cyan-100 text-cyan-700',
];
export const avatarColor = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const TAG_COLORS = [
  'bg-brand-50 text-brand-600',
  'bg-purple-50 text-purple-600',
  'bg-emerald-50 text-emerald-600',
  'bg-amber-50 text-amber-600',
  'bg-rose-50 text-rose-600',
  'bg-cyan-50 text-cyan-600',
];
export const tagColor = (tag: string) => TAG_COLORS[tag.charCodeAt(0) % TAG_COLORS.length];
