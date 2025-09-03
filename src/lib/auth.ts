import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';

// Nome fixo do cookie de sessão usado para recuperar o token no browser
const SESSION_COOKIE = 'session_token';
// Tempo de vida padrão da sessão (em horas). Simples e direto para o demo.
const SESSION_TTL_HOURS = 24; // 1 dia

/**
 * Gera o hash de uma senha em texto puro usando bcrypt.
 * Camada fina para facilitar futura troca de algoritmo.
 */
export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

/**
 * Compara uma senha informada com o hash armazenado.
 */
export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

/**
 * Cria novo usuário garantindo unicidade de e‑mail.
 * Lança erro se e‑mail já estiver cadastrado.
 */
export async function createUser(email: string, password: string, name?: string) {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new Error('E-mail já cadastrado');
  const passwordHash = await hashPassword(password);
  return prisma.user.create({ data: { email, passwordHash, name } });
}

/**
 * Cria sessão persistida no banco + grava cookie HttpOnly.
 * Retorna o token gerado.
 */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  await prisma.session.create({ data: { token, userId, expiresAt } });
  const c = await cookies();
  c.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', expires: expiresAt });
  return token;
}

/**
 * Retorna o usuário autenticado (ou null), validando expiração.
 * Se a sessão expirou, faz cleanup silencioso.
 */
export async function getCurrentUser() {
  const c = await cookies();
  const token = c.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { token }, include: { user: true } });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
  await prisma.session.delete({ where: { token } }).catch(() => {});
  c.delete(SESSION_COOKIE);
    return null;
  }
  return session.user;
}

/** Obtém o usuário ou lança erro se não autenticado. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthenticated');
  return user;
}

/**
 * Invalida sessão atual (se existir) e remove cookie.
 */
export async function logout() {
  const c = await cookies();
  const token = c.get(SESSION_COOKIE)?.value;
  if (token) {
  await prisma.session.delete({ where: { token } }).catch(() => {});
  c.delete(SESSION_COOKIE);
  }
}

/**
 * Limpa sessões expiradas (pode ser agendado em cron / job).
 */
export async function revokeExpiredSessions() {
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
}
