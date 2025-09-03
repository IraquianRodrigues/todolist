import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * PATCH /api/tasks/:id
 * Se body.title válido -> atualiza título; caso contrário faz toggle do completed.
 */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const id = Number(params.id);
    if (Number.isNaN(id)) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    
    const task = await prisma.task.findUnique({ where: { id } });
      if (!task) return NextResponse.json({ error: 'Task não encontrada' }, { status: 404 });
       if (task.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
       let data: { completed?: boolean; title?: string } = {};
    
    try {
        const body = await req.json().catch(() => undefined);
        if (body && typeof body.title === 'string' && body.title.trim()) {
            data.title = body.title.trim();
        }
    } catch { }
     if (!data.title) {
        data.completed = !task.completed;
    }
     const updated = await prisma.task.update({ where: { id }, data });
     return NextResponse.json(updated);
}

/**
 * DELETE /api/tasks/:id
 * Remove a tarefa se pertencer ao usuário autenticado.
 */
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
   
    const id = Number(params.id);
    if (Number.isNaN(id)) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
   
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return NextResponse.json({ error: 'Task não encontrada' }, { status: 404 });
    if (task.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
   
    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ ok: true });
}
