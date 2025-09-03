import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

// Mocks devem vir antes de importar o módulo que os usa
vi.mock('next/cache', () => ({
  revalidatePath: () => { /* noop em testes */ }
}));
vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => ({ id: 1, email: 'demo@ex.com' }))
}));

import { prisma } from '@/lib/prisma';
import { createTask, toggleTaskById, deleteTaskById } from './taskActions';

describe('Task server actions', () => {
  beforeAll(async () => {
    await prisma.$connect();
    await prisma.session.deleteMany();
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
  await prisma.user.create({ data: { id: 1, email: 'demo@ex.com', passwordHash: 'x' } });
  });
  afterAll(async () => { await prisma.$disconnect(); });

  it('creates a task', async () => {
    const fd = new FormData();
    fd.set('title', 'Primeira');
    await createTask(fd);
    const all = await prisma.task.findMany({ where: { userId: 1 } });
    expect(all.length).toBe(1);
  });

  it('toggle + delete', async () => {
    const task = await prisma.task.create({ data: { title: 'Toggle', userId: 1 } });
    await toggleTaskById(task.id);
    const updated = await prisma.task.findUnique({ where: { id: task.id } });
    expect(updated?.completed).toBe(true);
    await deleteTaskById(task.id);
    const gone = await prisma.task.findUnique({ where: { id: task.id } });
    expect(gone).toBeNull();
  });
});
