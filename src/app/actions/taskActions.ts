"use server";

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * Cria uma nova tarefa para o usuário autenticado.
 * Ignora silenciosamente se não autenticado ou título inválido.
 */
export async function createTask(formData: FormData): Promise<void> {
    const user = await getCurrentUser();
    if (!user) return; // não logado
    const title = (formData.get('title') as string)?.trim();
    if (!title) return;
    await prisma.task.create({ data: { title, userId: user.id } });
    revalidatePath('/');
}

/** Alterna o campo completed de uma tarefa específica. */
export async function toggleTask(id: number): Promise<void> {
    const user = await getCurrentUser();
    if (!user) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.update({ where: { id }, data: { completed: !task.completed } });
    revalidatePath('/');
}

/** Remove a tarefa se pertencer ao usuário. */
export async function deleteTask(id: number): Promise<void> {
    const user = await getCurrentUser();
    if (!user) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.delete({ where: { id } });
    revalidatePath('/');
}

/** Atualiza título via submissão <form>. */
export async function updateTaskTitle(formData: FormData): Promise<void> {
    const user = await getCurrentUser();
    if (!user) return;
    const idRaw = formData.get('id');
    const title = (formData.get('title') as string)?.trim();
    if (!idRaw || !title) return;
    const id = Number(idRaw);
    if (Number.isNaN(id)) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.update({ where: { id }, data: { title } });
    revalidatePath('/');
}

/** Atualiza título recebendo parâmetros diretos (uso em componente client). */
export async function updateTaskTitleById(id: number, title: string): Promise<void> {
    const user = await getCurrentUser();
    if (!user) return;
    const t = title.trim();
    if (!t || Number.isNaN(id)) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.update({ where: { id }, data: { title: t } });
    revalidatePath('/');
}

/** Alterna completed via chamada direta (fallback / fetch). */
export async function toggleTaskById(id: number): Promise<void> {
    const user = await getCurrentUser();
    if (!user || Number.isNaN(id)) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.update({ where: { id }, data: { completed: !task.completed } });
    revalidatePath('/');
}

/** Deleta tarefa via chamada direta (fallback / fetch). */
export async function deleteTaskById(id: number): Promise<void> {
    const user = await getCurrentUser();
    if (!user || Number.isNaN(id)) return;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== user.id) return;
    await prisma.task.delete({ where: { id } });
    revalidatePath('/');
}

// Wrappers para uso direto em <form action={...}> em componentes client

/** Wrapper para usar em <form action={...}> no client. */
export async function toggleTaskAction(formData: FormData): Promise<void> {
    const id = Number(formData.get('id'));
    if (Number.isNaN(id)) return;
    await toggleTask(id);
}

/** Wrapper para deletar via <form>. */
export async function deleteTaskAction(formData: FormData): Promise<void> {
    const id = Number(formData.get('id'));
    if (Number.isNaN(id)) return;
    await deleteTask(id);
}
