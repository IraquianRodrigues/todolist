import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from './prisma';
import { createHash } from 'crypto';
import bcrypt from 'bcryptjs';

// Pequeno teste de integridade do bcrypt e modelo User

describe('Auth basics', () => {
  beforeAll(async () => {
    await prisma.$connect();
    // Limpa tabelas (ordem por FK)
    await prisma.session.deleteMany();
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('hash + verify password', async () => {
    const password = 'senha-segura';
    const hash = await bcrypt.hash(password, 10);
    expect(hash).toMatch(/\$2[aby]\$/);
    const ok = await bcrypt.compare(password, hash);
    expect(ok).toBe(true);
  });

  it('creates a user record', async () => {
    const email = 'teste+' + Date.now() + '@ex.com';
    const passwordHash = createHash('sha256').update('dummy').digest('hex'); // não usado em auth real aqui
    const user = await prisma.user.create({ data: { email, passwordHash } });
    expect(user.id).toBeGreaterThan(0);
    const found = await prisma.user.findUnique({ where: { email } });
    expect(found?.email).toBe(email);
  });
});
