import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createSession } from '@/lib/auth';

/**
 * POST /api/auth/login
 * Fluxo:
 * 1. Valida presença de email e senha.
 * 2. Localiza usuário por email (case-insensitive via toLowerCase()).
 * 3. Compara senha usando bcrypt.
 * 4. Cria sessão e retorna dados básicos do usuário.
 * Erros retornam status claros (400 credenciais incompletas, 401 usuário ou senha incorretos).
 */


export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 });
  }

  await createSession(user.id); // grava cookie + registro de sessão
  return NextResponse.json({ id: user.id, email: user.email, name: user.name });
}
