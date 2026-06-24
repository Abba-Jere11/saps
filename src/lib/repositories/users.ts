import { doc, getDoc, setDoc } from 'firebase/firestore';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEMO_MODE } from '@/lib/config';
import * as mockUsers from '@/lib/mock/users';
import type { AppRole, AppUserProfile } from './types';

export type { AppRole, AppUserProfile } from './types';
export { validateExecutiveId } from './types';

export async function getUserProfile(uid: string) {
  if (DEMO_MODE) return mockUsers.getUserProfile(uid);
  const ref = doc(db!, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as AppUserProfile) : null;
}

export async function setUserProfile(profile: AppUserProfile) {
  if (DEMO_MODE) return mockUsers.setUserProfile(profile);
  const ref = doc(db!, 'users', profile.uid);
  await setDoc(ref, profile);
}

export async function updateUserProfile(uid: string, updates: Partial<AppUserProfile>) {
  if (DEMO_MODE) return mockUsers.updateUserProfile(uid, updates);
  const ref = doc(db!, 'users', uid);
  await setDoc(ref, updates, { merge: true });
}

export async function listUsersWithPhone(excludeRole?: AppRole) {
  if (DEMO_MODE) return mockUsers.listUsersWithPhone(excludeRole);
  const col = collection(db!, 'users');
  const q = excludeRole ? query(col, where('role', '!=', excludeRole)) : col;
  const snap = await getDocs(q as any);
  return snap.docs
    .map(d => d.data() as AppUserProfile)
    .filter(u => !!u.phone);
}

export async function listExecutives() {
  if (DEMO_MODE) return mockUsers.listExecutives();
  const col = collection(db!, 'users');
  const q = query(col, where('role', '==', 'executive'));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as AppUserProfile);
}
