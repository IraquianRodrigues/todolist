"use client";
import { Task } from '@prisma/client';
import { updateTaskTitleById, toggleTaskById, deleteTaskById } from '@/app/actions/taskActions';
import { useRouter } from 'next/navigation';
import { useToast } from './ToastProvider';
import { useState, useTransition } from 'react';

/**
 * Item de tarefa individual.
 * Fornece botões para: alternar conclusão, editar título e excluir.
 * Implementa estratégia resiliente: tenta primeiro via API fetch; se falhar, usa Server Action fallback.
 */
export default function TaskItem({ task }: { task: Task }) {
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(task.title);
    const [isPending, startTransition] = useTransition();
    const { push } = useToast();
    const router = useRouter();

    return (
    <li className="group flex items-center gap-3 card-surface px-4 py-3 text-sm animate-fade-in-up transition-transform hover:-translate-y-[2px]">
            {/* Botão de toggle minimalista estilo checkbox */}
            <button
                onClick={async () => {
                    if (isPending) return;
                    startTransition(async () => {
                        let ok = false;
                        try {
                            const res = await fetch(`/api/tasks/${task.id}`, { method: 'PATCH' });
                            ok = res.ok;
                            if (!res.ok) {
                                const data = await res.json().catch(() => ({}));
                                push(data.error || 'Falha ao alternar (API)', 'error');
                            }
                        } catch {
                            push('Erro de rede na API, tentando fallback', 'error');
                        }
                        if (!ok) {
                            try {
                                await toggleTaskById(task.id);
                                ok = true;
                            } catch { /* silence */ }
                        }
                        if (ok) push(task.completed ? 'Marcada como pendente' : 'Tarefa concluída', 'success');
                        router.refresh();
                    });
                }}
                className={`size-4 rounded border flex items-center justify-center text-[10px] transition focus:outline-none focus:ring-2 focus:ring-blue-500/60 ${task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-neutral-500 hover:border-blue-400'} `}
                aria-label={task.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
                title={task.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
                disabled={isPending}
            >
                {isPending ? '…' : (task.completed ? '✓' : '')}
            </button>
            {editing ? (
                <div className="flex flex-1 items-center gap-2">
                    {/* Campo de edição inline do título */}
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={140}
                        className="flex-1 rounded border px-2 py-1 text-xs focus:ring-2 focus:ring-blue-500"
                        autoFocus
                    />
                    <div className="flex gap-1">
                        {/* Salva alteração de título */}
                        <button
                            disabled={isPending || !title.trim() || title.trim() === task.title}
                            onClick={() => startTransition(async () => { await updateTaskTitleById(task.id, title); setEditing(false); })}
                            className="rounded bg-blue-600 text-white text-xs px-2 py-1 disabled:opacity-50"
                        >Salvar</button>
                        {/* Cancela edição e restaura valor original */}
                        <button
                            type="button"
                            className="rounded border text-xs px-2 py-1"
                            onClick={() => { setEditing(false); setTitle(task.title); }}
                        >Cancelar</button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Título ou título com risco se concluída */}
                    <span className={task.completed ? 'line-through text-neutral-500 flex-1' : 'flex-1 transition-colors font-medium tracking-tight'}>{task.title}</span>
                    <time className="text-[10px] text-neutral-400" dateTime={task.createdAt.toISOString()}>
                        {new Date(task.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    </time>
                    {/* Entra no modo edição */}
                    <button
                        onClick={() => setEditing(true)}
                        className="text-xs px-2 py-1 rounded transition opacity-60 hover:opacity-100 hover:underline"
                        title="Editar tarefa"
                    >Editar</button>
                    {/* Botão redundante para concluir/voltar a pendente com estilo mais chamativo */}
                    <button
                        onClick={async () => {
                            if (isPending) return;
                            startTransition(async () => {
                                let ok = false;
                                try {
                                    const res = await fetch(`/api/tasks/${task.id}`, { method: 'PATCH' });
                                    ok = res.ok;
                                    if (!res.ok) {
                                        const data = await res.json().catch(() => ({}));
                                        push(data.error || 'Falha ao atualizar (API)', 'error');
                                    }
                                } catch {
                                    push('Erro de rede na API, fallback', 'error');
                                }
                                if (!ok) {
                                    try { await toggleTaskById(task.id); ok = true; } catch {}
                                }
                                if (ok) push(task.completed ? 'Marcada como pendente' : 'Tarefa concluída', 'success');
                                router.refresh();
                            });
                        }}
                        className={`text-xs px-2 py-1 rounded transition font-medium ${task.completed ? 'text-blue-600 opacity-60 hover:opacity-100 hover:underline' : 'text-green-600 bg-green-100/20 border border-green-200/30 hover:bg-green-100/30 hover:scale-105'} `}
                        aria-label={task.completed ? 'Marcar como pendente' : 'Concluir tarefa'}
                        title={task.completed ? 'Marcar como pendente' : 'Concluir tarefa'}
                        disabled={isPending}
                    >{task.completed ? 'Pendente' : 'Concluir'}</button>
                    {/* Excluir tarefa (confirmação básica via confirm) */}
                    <button
                        onClick={async () => {
                            if (isPending) return;
                            if (!confirm('Excluir esta tarefa?')) return;
                            startTransition(async () => {
                                let ok = false;
                                try {
                                    const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
                                    ok = res.ok;
                                    if (!res.ok) {
                                        const data = await res.json().catch(() => ({}));
                                        push(data.error || 'Falha ao excluir (API)', 'error');
                                    }
                                } catch {
                                    push('Erro de rede na API, fallback', 'error');
                                }
                                if (!ok) {
                                    try { await deleteTaskById(task.id); ok = true; } catch {}
                                }
                                if (ok) push('Tarefa excluída', 'success');
                                router.refresh();
                            });
                        }}
                        className="text-red-500 text-xs px-2 py-1 rounded transition opacity-70 hover:opacity-100 hover:underline"
                        aria-label="Excluir"
                        title="Excluir tarefa"
                        disabled={isPending}
                    >Excluir</button>
                </>
            )}
        </li>
    );
}