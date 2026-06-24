import type { Memo, SharedMemo } from '@/lib/memos';

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

function seedMemos(): Memo[] {
  return [
    {
      id: 'memo-001',
      title: 'MacBook Pro 16" for Senior Developer',
      body: 'Request for a MacBook Pro 16" M3 Max to support machine learning workloads. Current laptop is 5 years old and cannot run required tooling.',
      amount: 2_850_000,
      price: 2_850_000,
      currency: 'NGN',
      vendor: 'iStore Nigeria',
      requesterId: 'demo-requester',
      requesterName: 'Ada Okonkwo',
      department: 'Engineering',
      status: 'pending',
      route: 'procurement',
      createdAt: daysAgo(2),
    },
    {
      id: 'memo-002',
      title: 'Ergonomic Office Chairs (Design Team)',
      body: 'Ten Herman Miller Aeron chairs for the design team. Existing chairs exceed recommended lifespan and staff have reported ergonomic issues.',
      amount: 4_800_000,
      price: 4_800_000,
      currency: 'NGN',
      vendor: 'Workspace Solutions Ltd',
      requesterId: 'demo-requester',
      requesterName: 'Ada Okonkwo',
      department: 'Engineering',
      status: 'pending',
      route: 'audit',
      procurementApprovedAt: daysAgo(1),
      createdAt: daysAgo(4),
      aiAnalysis: {
        status: 'fair',
        confidence: 0.91,
        reasoning: 'Price aligns with market rates for Herman Miller Aeron in Lagos.',
        estimatedMarketPrice: 'NGN 450,000 – 520,000 per unit',
      },
    },
    {
      id: 'memo-003',
      title: 'Quarterly Team Building Lunch',
      body: 'Catering for 25 marketing staff as part of quarterly team building. Vendor is an approved caterer on the SAPS supplier list.',
      amount: 375_000,
      price: 375_000,
      currency: 'NGN',
      vendor: 'Savory Events',
      requesterId: 'demo-requester',
      requesterName: 'Ada Okonkwo',
      department: 'Engineering',
      status: 'pending',
      route: 'finance',
      procurementApprovedAt: daysAgo(3),
      auditApprovedAt: daysAgo(2),
      forwardedBy: 'Group Managing Director',
      createdAt: daysAgo(5),
      auditAnalysis: {
        status: 'compliant',
        reasoning: 'Within departmental OPEX budget and uses approved vendor.',
        riskLevel: 'Low',
      },
    },
    {
      id: 'memo-004',
      title: 'Network Switch Upgrade – Floor 3',
      body: 'Replacement of aging Cisco switches on Floor 3 to improve network reliability ahead of ERP rollout.',
      amount: 1_200_000,
      price: 1_200_000,
      currency: 'NGN',
      vendor: 'TechHub NG',
      requesterId: 'demo-requester',
      requesterName: 'Ada Okonkwo',
      department: 'Engineering',
      status: 'paid',
      route: 'completed',
      procurementApprovedAt: daysAgo(10),
      auditApprovedAt: daysAgo(9),
      financeApprovedAt: daysAgo(8),
      paymentDate: daysAgo(7),
      paidAmount: 1_180_000,
      createdAt: daysAgo(12),
    },
    {
      id: 'memo-005',
      title: 'Standing Desks (Batch of 6)',
      body: 'Six adjustable standing desks for the open-plan engineering area to support hybrid work policy.',
      amount: 900_000,
      price: 900_000,
      currency: 'NGN',
      vendor: 'OfficeCraft',
      requesterId: 'demo-requester',
      requesterName: 'Ada Okonkwo',
      department: 'Engineering',
      status: 'rejected',
      route: 'procurement',
      rejectedAt: daysAgo(6),
      rejectedBy: 'procurement',
      rejectionReason: 'Duplicate request — similar items ordered last quarter.',
      createdAt: daysAgo(8),
    },
  ];
}

function seedSharedMemos(): SharedMemo[] {
  return [
    {
      id: 'shared-001',
      memoId: 'memo-003',
      toUid: 'demo-executive',
      position: 'Group Managing Director',
      title: 'Quarterly Team Building Lunch',
      body: 'Catering for 25 marketing staff as part of quarterly team building.',
      amount: 375_000,
      currency: 'NGN',
      department: 'Engineering',
      sharedByUid: 'demo-requester',
      sharedByName: 'Ada Okonkwo',
      sharedAt: now - 86400000,
      status: 'pending',
    },
  ];
}

let memos: Memo[] = seedMemos();
let sharedMemos: SharedMemo[] = seedSharedMemos();
let nextMemoId = 100;
let nextSharedId = 100;

type MemoListener = (list: Memo[]) => void;
type SharedListener = (list: SharedMemo[]) => void;

const memoListeners = new Set<MemoListener>();
const sharedListeners = new Map<string, Set<SharedListener>>();

function snapshotMemos(): Memo[] {
  return memos.map((m) => ({ ...m }));
}

function snapshotShared(): SharedMemo[] {
  return sharedMemos.map((m) => ({ ...m }));
}

function notifyMemos() {
  const snap = snapshotMemos();
  memoListeners.forEach((cb) => cb(snap));
}

function notifyShared(uid?: string) {
  const snap = snapshotShared();
  if (uid) {
    const set = sharedListeners.get(uid);
    if (set) {
      const filtered = snap.filter((s) => s.toUid === uid);
      set.forEach((cb) => cb(filtered));
    }
  } else {
    sharedListeners.forEach((set, key) => {
      const filtered = snap.filter((s) => s.toUid === key);
      set.forEach((cb) => cb(filtered));
    });
  }
}

export function subscribeMemos(cb: MemoListener): () => void {
  cb(snapshotMemos());
  memoListeners.add(cb);
  return () => memoListeners.delete(cb);
}

export function subscribeSharedMemos(uid: string, cb: SharedListener): () => void {
  const filtered = snapshotShared().filter((s) => s.toUid === uid);
  cb(filtered);
  if (!sharedListeners.has(uid)) sharedListeners.set(uid, new Set());
  sharedListeners.get(uid)!.add(cb);
  return () => sharedListeners.get(uid)?.delete(cb);
}

export function mockGetMemos(): Memo[] {
  return snapshotMemos();
}

export function mockGetMemo(id: string): Memo | undefined {
  return memos.find((m) => m.id === id);
}

export function mockAddMemo(data: Omit<Memo, 'status' | 'route' | 'createdAt' | 'id'>): string {
  const id = `memo-${++nextMemoId}`;
  memos = [
    {
      ...data,
      id,
      status: 'pending',
      route: 'procurement',
      createdAt: new Date().toISOString(),
    },
    ...memos,
  ];
  notifyMemos();
  return id;
}

export function mockUpdateMemo(id: string, updates: Partial<Memo>) {
  memos = memos.map((m) => (m.id === id ? { ...m, ...updates } : m));
  notifyMemos();
}

export function mockAddSharedMemo(data: Omit<SharedMemo, 'id'>): string {
  const id = `shared-${++nextSharedId}`;
  sharedMemos = [{ ...data, id }, ...sharedMemos];
  notifyShared(data.toUid);
  notifyMemos();
  return id;
}

export function mockGetSharedMemo(id: string): SharedMemo | undefined {
  return sharedMemos.find((s) => s.id === id);
}

export function mockUpdateSharedMemo(id: string, updates: Partial<SharedMemo>) {
  const prev = sharedMemos.find((s) => s.id === id);
  sharedMemos = sharedMemos.map((s) => (s.id === id ? { ...s, ...updates } : s));
  if (prev) notifyShared(prev.toUid);
}

export function resetDemoStore() {
  memos = seedMemos();
  sharedMemos = seedSharedMemos();
  nextMemoId = 100;
  nextSharedId = 100;
  notifyMemos();
  sharedListeners.forEach((_, uid) => notifyShared(uid));
}
