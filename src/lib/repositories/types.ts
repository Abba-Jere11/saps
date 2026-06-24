export type AppRole = 'requester' | 'procurement' | 'audit' | 'finance' | 'executive';

export type AppUserProfile = {
  uid: string;
  name: string;
  staffId: string;
  email: string;
  role: AppRole;
  department: string;
  createdAt: number;
  phone?: string;
  executiveId?: string;
  position?: 'Executive Director' | 'Group Managing Director' | 'The Chairman';
};

export function validateExecutiveId(id: string) {
  return id.trim().toLowerCase() === 'kamar1805';
}
