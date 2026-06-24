import type { AppRole, AppUserProfile } from '@/lib/repositories/types';
import { DEMO_USERS } from './demoUsers';

export async function getUserProfile(uid: string): Promise<AppUserProfile | null> {
  return DEMO_USERS.find((u) => u.uid === uid) ?? null;
}

export async function setUserProfile(profile: AppUserProfile): Promise<void> {
  const idx = DEMO_USERS.findIndex((u) => u.uid === profile.uid);
  if (idx >= 0) DEMO_USERS[idx] = profile;
  else DEMO_USERS.push(profile);
}

export async function updateUserProfile(uid: string, updates: Partial<AppUserProfile>): Promise<void> {
  const user = DEMO_USERS.find((u) => u.uid === uid);
  if (user) Object.assign(user, updates);
}

export async function listUsersWithPhone(excludeRole?: AppRole): Promise<AppUserProfile[]> {
  return DEMO_USERS.filter((u) => !!u.phone && u.role !== excludeRole);
}

export async function listExecutives(): Promise<AppUserProfile[]> {
  return DEMO_USERS.filter((u) => u.role === 'executive');
}
