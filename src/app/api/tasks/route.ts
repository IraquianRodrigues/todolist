import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/tasks
 * Lista as tarefas do usuário autenticado (ou [] se anônimo).
 */
export async function GET() {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json([], { status: 200 });
    const tasks = await prisma.task.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
    return NextResponse.json(tasks);
}

/**
 * POST /api/tasks
 * Cria uma nova task. Requer autenticação.
 */
export async function POST(req: NextRequest) {
    const user = await getCurrentUser();
      if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
      const { title } = await req.json();
    
    if (!title || typeof title !== 'string' || !title.trim()) {
        return NextResponse.json({ error: 'Título inválido' }, { status: 400 });
    }
    const task = await prisma.task.create({ data: { title: title.trim(), userId: user.id } });
        return NextResponse.json(task, { status: 201 });
}
