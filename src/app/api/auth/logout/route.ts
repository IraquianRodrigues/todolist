import { NextRequest, NextResponse } from 'next/server';
import { logout } from '@/lib/auth';


// FUNÇÃO DE LOGOUT
export async function POST(_req: NextRequest) {
  await logout();
  return NextResponse.json({ ok: true });
}
