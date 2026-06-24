import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEMO_MODE } from '@/lib/config';
import * as mockRequests from '@/lib/mock/requests';
import type { ProcurementRequest } from '@/context/AppContext';

export async function fetchRequestsByRole(role: string) {
  if (DEMO_MODE) return mockRequests.fetchRequestsByRole(role);
  const col = collection(db!, 'requests');
  const q = query(col, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as ProcurementRequest[];
}

export async function createRequest(data: Omit<ProcurementRequest, 'id' | 'createdAt'>) {
  if (DEMO_MODE) return mockRequests.createRequest(data);
  const col = collection(db!, 'requests');
  const docRef = await addDoc(col, { ...data, createdAt: serverTimestamp() });
  return docRef.id;
}
