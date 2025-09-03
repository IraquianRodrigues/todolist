"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './ToastProvider';

export default function AuthForm() {
  const [mode, setMode] = useState<'login'|'register'>('login');
  const [loading, setLoading] = useState(false);
  const { push } = useToast();
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email'));
    const password = String(fd.get('password'));
    const name = fd.get('name') ? String(fd.get('name')) : undefined;
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro');
      push(mode === 'login' ? 'Login realizado' : 'Conta criada', 'success');
      router.push('/');
      router.refresh();
    } catch (err: any) {
      push(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card-surface p-6 w-full max-w-sm mx-auto space-y-4">
      <h1 className="text-xl font-semibold text-center">{mode === 'login' ? 'Login' : 'Criar conta'}</h1>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <input name="name" placeholder="Nome" className="input-base w-full" />
        )}
        <input name="email" type="email" placeholder="Email" className="input-base w-full" required />
        <input name="password" type="password" placeholder="Senha" className="input-base w-full" required />
        <button disabled={loading} className="btn-primary w-full py-2 disabled:opacity-50">{loading ? '...' : (mode === 'login' ? 'Entrar' : 'Registrar')}</button>
      </form>
      <button
        onClick={() => setMode(m => m === 'login' ? 'register' : 'login')}
        className="text-xs text-blue-400 hover:underline mx-auto block"
      >{mode === 'login' ? 'Criar nova conta' : 'Já tenho conta'}</button>
    </div>
  );
}
