import type { Department } from '@/lib/repositories/departments';

const departments: Department[] = [
  { name: 'Engineering', budget: 20_000_000, spent: 4_500_000 },
  { name: 'Procurement', budget: 5_000_000, spent: 1_200_000 },
  { name: 'Marketing', budget: 8_000_000, spent: 2_100_000 },
];

export async function listDepartments(): Promise<Department[]> {
  return [...departments];
}

export async function ensureDepartmentsFromUsers(_defaultBudget = 20_000_000): Promise<void> {
  // no-op in demo mode
}

export async function updateDepartmentSpend(name: string, delta: number): Promise<void> {
  const dept = departments.find((d) => d.name === name);
  if (dept) dept.spent = Math.max(0, dept.spent + delta);
}
