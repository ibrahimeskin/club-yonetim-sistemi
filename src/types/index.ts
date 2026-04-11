// ============================================================
// src/types/index.ts — PDF raporuna dayalı tüm tipler
// ============================================================

// ── Roller (Rapor Bölüm 5.5 RBAC Matrisi) ──────────────────
export type GlobalRole = 'SUPER_ADMIN' | 'SKS_MANAGER' | null;
export type ClubRoleType = 'PRESIDENT' | 'VICE_PRESIDENT' | 'MEMBER' | 'PENDING';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
export type CheckInMethod = 'QR' | 'GEOFENCE' | 'MANUAL';

// ── Kullanıcı (identity_users tablosu) ─────────────────────
export interface User {
  id: string;
  fullName: string;
  email: string;
  studentNumber: string;
  emailVerified: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  avatarUrl?: string;
  createdAt: string;
}

// ── Kulüp rolü (clubs_memberships) ─────────────────────────
export interface ClubRole {
  clubId: string;
  clubName: string;
  role: ClubRoleType;
  joinedAt: string;
}

// ── Kulüp (clubs_clubs) ────────────────────────────────────
export interface Club {
  id: string;
  name: string;
  description: string;
  logoUrl?: string;
  isActive: boolean;
  memberCount: number;
  presidentName: string;
  tags: string[];
  createdAt: string;
}

// ── Üyelik (clubs_memberships) ─────────────────────────────
export interface Membership {
  id: string;
  clubId: string;
  userId: string;
  role: ClubRoleType;
  joinedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'studentNumber'>;
}

// ── Etkinlik (events_events) ───────────────────────────────
export interface Event {
  id: string;
  clubId: string;
  clubName: string;
  title: string;
  description: string;
  capacity: number;
  currentAttendees: number;
  version: number;
  location: string;
  latitude?: number;
  longitude?: number;
  startTime: string;
  endTime: string;
  status: EventStatus;
  tags: string[];
  createdAt: string;
}

// ── Katılım (events_attendances) ──────────────────────────
export interface Attendance {
  eventId: string;
  userId: string;
  checkInMethod: CheckInMethod;
  joinedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'studentNumber'>;
  event?: Pick<Event, 'id' | 'title' | 'startTime'>;
}

// ── Demo kullanıcı tanımı ──────────────────────────────────
export interface DemoUser {
  label: string;
  role: string;
  description: string;
  email: string;
  password: string;
  user: User;
  globalRole: GlobalRole;
  clubRoles: ClubRole[];
  color: string;
}
