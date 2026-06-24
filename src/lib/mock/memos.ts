import type { Memo, SharedMemo } from '@/lib/memos';
import {
  mockAddMemo,
  mockAddSharedMemo,
  mockGetMemo,
  mockGetSharedMemo,
  mockUpdateMemo,
  mockUpdateSharedMemo,
  subscribeMemos,
  subscribeSharedMemos,
} from './store';

export async function createMemo(data: Omit<Memo, 'status' | 'route' | 'createdAt' | 'id'>) {
  return mockAddMemo(data);
}

export function listenProcurementMemos(cb: (list: Memo[]) => void) {
  return subscribeMemos((list) => {
    const filtered = list
      .filter((m) => m.route === 'procurement' || m.route === 'completed')
      .sort((a, b) => {
        const ta = typeof a.createdAt === 'string' ? a.createdAt : '';
        const tb = typeof b.createdAt === 'string' ? b.createdAt : '';
        return tb.localeCompare(ta);
      });
    cb(filtered);
  });
}

export function listenProcurementHistory(cb: (list: Memo[]) => void) {
  return subscribeMemos((list) => {
    const items = list
      .filter((m) => !!m.procurementApprovedAt)
      .sort(
        (a, b) =>
          new Date(b.procurementApprovedAt!).getTime() - new Date(a.procurementApprovedAt!).getTime()
      );
    cb(items);
  });
}

export async function shareMemoToExecutive(memo: Memo, executiveUid: string, position?: string) {
  await mockAddSharedMemo({
    memoId: memo.id!,
    toUid: executiveUid,
    position: position || undefined,
    title: memo.title,
    body: memo.body,
    amount: memo.amount || memo.price || 0,
    currency: memo.currency || 'NGN',
    department: memo.department || 'General',
    sharedByUid: memo.requesterId,
    sharedByName: memo.requesterName || 'Unknown',
    sharedAt: Date.now(),
    status: 'pending',
  });
}

export function listenExecutiveSharedMemos(uid: string, cb: (list: SharedMemo[]) => void) {
  return subscribeSharedMemos(uid, cb);
}

export async function executiveApproveAndForward(sharedMemoId: string, executivePosition: string) {
  await mockUpdateSharedMemo(sharedMemoId, {
    status: 'forwarded',
    actionDate: new Date().toISOString(),
  });
  const data = mockGetSharedMemo(sharedMemoId);
  if (data?.memoId) {
    await mockUpdateMemo(data.memoId, {
      route: 'finance',
      status: 'pending',
      auditApprovedAt: new Date().toISOString(),
      forwardedBy: executivePosition || 'Executive',
    });
  }
}

export async function executiveRejectMemo(sharedMemoId: string, reason: string) {
  await mockUpdateSharedMemo(sharedMemoId, {
    status: 'rejected',
    actionDate: new Date().toISOString(),
    rejectionReason: reason,
  });
  const data = mockGetSharedMemo(sharedMemoId);
  if (data?.memoId) {
    await mockUpdateMemo(data.memoId, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: 'Executive',
      rejectionReason: reason,
    });
  }
}

export const listenAuditMemos = (callback: (memos: Memo[]) => void) => {
  return subscribeMemos((list) => {
    callback(list.filter((m) => m.route === 'audit' && m.status === 'pending'));
  });
};

export function listenFinanceMemos(cb: (list: Memo[]) => void) {
  return subscribeMemos((list) => {
    const items = list
      .filter((m) => m.route === 'finance' || m.route === 'completed')
      .sort((a, b) => {
        const ta = typeof a.createdAt === 'string' ? a.createdAt : '';
        const tb = typeof b.createdAt === 'string' ? b.createdAt : '';
        return tb.localeCompare(ta);
      });
    cb(items);
  });
}

export async function updateMemoAnalysis(id: string, analysis: Memo['aiAnalysis']) {
  mockUpdateMemo(id, { aiAnalysis: analysis });
}

export async function updateMemoAudit(id: string, analysisData: Memo['auditAnalysis']) {
  mockUpdateMemo(id, { auditAnalysis: analysisData, updatedAt: new Date().toISOString() });
}

export async function updateMemoAction(
  id: string,
  action: 'approve' | 'reject' | 'pay',
  currentRoute: 'procurement' | 'audit' | 'finance',
  data?: { reason?: string; receiptUrl?: string; paidAmount?: number }
) {
  let updates: Partial<Memo> = {};

  if (action === 'reject') {
    updates = {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: currentRoute,
      rejectionReason: data?.reason || undefined,
    };
  } else if (action === 'approve') {
    if (currentRoute === 'procurement') {
      updates = {
        route: 'audit',
        status: 'pending',
        procurementApprovedAt: new Date().toISOString(),
      };
    } else if (currentRoute === 'audit') {
      updates = {
        route: 'finance',
        status: 'pending',
        auditApprovedAt: new Date().toISOString(),
      };
    }
  } else if (action === 'pay' && currentRoute === 'finance') {
    updates = {
      status: 'paid',
      route: 'completed',
      paymentDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      receiptUrl: data?.receiptUrl || undefined,
      paidAmount: data?.paidAmount || undefined,
    };
  }

  mockUpdateMemo(id, updates);
}

export async function confirmItemPurchase(id: string, receiptUrl: string) {
  mockUpdateMemo(id, {
    purchaseConfirmedAt: new Date().toISOString(),
    purchaseReceiptUrl: receiptUrl,
  });
}

export function listenUserMemos(userId: string, cb: (list: Memo[]) => void) {
  return subscribeMemos((list) => {
    const items = list
      .filter((m) => m.requesterId === userId)
      .sort((a, b) => {
        const ta = typeof a.createdAt === 'string' ? a.createdAt : '';
        const tb = typeof b.createdAt === 'string' ? b.createdAt : '';
        return tb.localeCompare(ta);
      });
    cb(items);
  });
}
