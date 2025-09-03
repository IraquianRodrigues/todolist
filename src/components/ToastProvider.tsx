"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

// Representa um toast individual que será exibido na tela.
// id: identificador único gerado localmente
// message: texto apresentado ao usuário
// type: variação visual (info, success ou error)
type Toast = { id: number; message: string; type?: 'info' | 'success' | 'error'; };

// Interface exposta pelo contexto para permitir disparar novos toasts.
interface ToastContextValue {
  /**
   * Adiciona um novo toast à fila.
   * @param message Mensagem de exibição.
   * @param type Tipo visual (info | success | error).
   * @param ttlMs Tempo de vida em ms antes de desaparecer automaticamente.
   */
  push: (message: string, type?: Toast['type'], ttlMs?: number) => void;
}

// Contexto React (inicialmente nulo) que será preenchido pelo provider.
const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Componente de alto nível que envolve a aplicação e provê o sistema de toasts.
 * Armazena localmente a lista de toasts e remove cada um após o TTL.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  /**
   * Cria um novo toast e agenda sua remoção automática.
   */
  const push = useCallback((message: string, type: Toast['type'] = 'info', ttlMs = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(ts => [...ts, { id, message, type }]);
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), ttlMs);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed inset-x-0 top-2 flex flex-col items-center gap-2 z-50 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded border px-4 py-2 text-sm shadow backdrop-blur bg-neutral-900/80 text-white flex items-center gap-2 animate-fade-in-up ${
              t.type === 'success' ? 'border-green-500' : t.type === 'error' ? 'border-red-500' : 'border-neutral-600'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook auxiliar para consumir o contexto de toasts.
 * Garante que seja usado dentro do provider.
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast deve ser usado dentro de <ToastProvider>');
  return ctx;
}

// Pequena animação
// (Tailwind inline) -> adicionar classes utilitárias no CSS global se quiser refinar