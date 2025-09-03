import { NextRequest, NextResponse } from 'next/server';
import { createUser, createSession } from '@/lib/auth';

/**
 * POST /api/auth/register
 * Cria novo usuário e já autentica (auto login) gerando sessão.
 * Erros comuns:
 *  - 400 campos ausentes
 *  - 400 e-mail já cadastrado (propagado do createUser)
 */
export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();
      if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });
    }
   
    const user = await createUser(email.toLowerCase(), password, name);
      await createSession(user.id); // login automático pós-registro
      return NextResponse.json({ id: user.id, email: user.email, name: user.name });
  } 
  
    catch (e: any) {
      return NextResponse.json({ error: e.message || 'Erro ao registrar' }, { status: 400 });
  }
}
