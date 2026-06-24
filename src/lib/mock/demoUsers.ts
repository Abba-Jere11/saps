import type { AppRole, AppUserProfile } from '@/lib/repositories/types';

export const DEMO_USERS: AppUserProfile[] = [
  {
    uid: 'demo-requester',
    name: 'Abdullahi Mustapha',
    staffId: 'SAP-1042',
    email: 'requester@demo.saps',
    role: 'requester',
    department: 'Engineering',
    createdAt: Date.now(),
    phone: '+2348012345678',
  },
  {
    uid: 'demo-procurement',
    name: 'Mustapha Abdullahi',
    staffId: 'SAP-2011',
    email: 'procurement@demo.saps',
    role: 'procurement',
    department: 'Procurement',
    createdAt: Date.now(),
    phone: '+2348023456789',
  },
  {
    uid: 'demo-audit',
    name: 'Abdu;llahi Mustapha',
    staffId: 'SAP-3015',
    email: 'audit@demo.saps',
    role: 'audit',
    department: 'Internal Audit',
    createdAt: Date.now(),
    phone: '+2348034567890',
  },
  {
    uid: 'demo-finance',
    name: 'Abdullahi Mustapha',
    staffId: 'SAP-4018',
    email: 'finance@demo.saps',
    role: 'finance',
    department: 'Finance',
    createdAt: Date.now(),
    phone: '+2348045678901',
  },
  {
    uid: 'demo-executive',
    name: 'Abdullahi Mustapha',
    staffId: 'SAP-9001',
    email: 'executive@demo.saps',
    role: 'executive',
    department: 'Executive Office',
    createdAt: Date.now(),
    executiveId: 'Kamar1805',
    position: 'Group Managing Director',
    phone: '+2348056789012',
  },
];

export function getDemoUserByRole(role: AppRole): AppUserProfile {
  const user = DEMO_USERS.find((u) => u.role === role);
  if (!user) throw new Error(`No demo user for role: ${role}`);
  return user;
}

export function getDemoUserByEmail(email: string): AppUserProfile | undefined {
  return DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
