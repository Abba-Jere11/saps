import type { ProcurementRequest } from '@/context/AppContext';

const MOCK_REQUESTS: ProcurementRequest[] = [
  {
    id: 'req-1',
    title: 'MacBook Pro 16"',
    description: 'High-performance laptop for development team',
    quantity: 1,
    model: 'MacBook Pro 16" M3 Max',
    price: 2500,
    status: 'PENDING_PROCUREMENT',
    requester: 'Ada Okonkwo',
    department: 'Engineering',
    createdAt: new Date('2025-01-15'),
    memo: 'Required for senior developer ML workloads.',
    priceVerified: false,
  },
  {
    id: 'req-2',
    title: 'Ergonomic Office Chairs',
    description: 'Premium ergonomic chairs for the design team',
    quantity: 10,
    model: 'Herman Miller Aeron',
    price: 800,
    status: 'PENDING_AUDIT',
    requester: 'Ada Okonkwo',
    department: 'Engineering',
    createdAt: new Date('2025-01-14'),
    priceVerified: true,
    complianceScore: 92,
  },
];

let requests = [...MOCK_REQUESTS];
let nextId = 100;

export async function fetchRequestsByRole(_role: string): Promise<ProcurementRequest[]> {
  return [...requests];
}

export async function createRequest(
  data: Omit<ProcurementRequest, 'id' | 'createdAt'>
): Promise<string> {
  const id = `req-${++nextId}`;
  requests = [{ ...data, id, createdAt: new Date() }, ...requests];
  return id;
}
