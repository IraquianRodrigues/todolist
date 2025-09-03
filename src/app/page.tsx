import { prisma } from '@/lib/prisma';
import { createTask } from './actions/taskActions';
import { getCurrentUser, logout } from '@/lib/auth';
import { redirect } from 'next/navigation';
import TaskItem from '@/components/TaskItem';
import { StatusFilters } from '@/components/StatusFilters';
import { TaskSection } from '@/components/TaskSection';

// Indica ao Next que esta página deve ser sempre gerada dinamicamente
// evitando cache para facilitar a demonstração com mutações constantes.
export const dynamic = 'force-dynamic'; // força atualização simples (demo)

// Tipagem simplificada dos searchParams recebidos via rota App Router.
interface PageProps {
  searchParams?: { [k: string]: string | string[] | undefined };
}

// -------------------- Helpers --------------------
/**
 * Normaliza o valor de status vindo da querystring para um dos
 * três valores reconhecidos: all | pending | done.
 * Aceita algumas variantes para "done" em português/inglês.
 */
function normalizeStatus(raw: unknown): 'all' | 'pending' | 'done' {
  if (typeof raw !== 'string') return 'all';
  const val = raw.toLowerCase();
  if (val === 'pending') return 'pending';
  if (['done', 'concluidas', 'concluídas', 'completed'].includes(val)) return 'done';
  return 'all';
}

/**
 * Extrai o primeiro nome se existir; caso contrário usa a parte
 * anterior ao @ do e-mail como fallback amigável.
 */
function getDisplayName(user: { name: string | null; email: string }) {
  if (user.name && user.name.trim()) return user.name.split(' ')[0];
  return user.email.split('@')[0];
}

// -------------------- Page --------------------
/**
 * Página principal da aplicação (SSR / Server Component).
 * Responsabilidades:
 *  - Garantir que o usuário esteja autenticado (senão redireciona).
 *  - Buscar tarefas do usuário no banco (ordenadas por criação).
 *  - Calcular listas derivadas (pendentes, concluídas, filtrada).
 *  - Renderizar formulário de criação + filtros + seções de tarefas.
 */
export default async function Home({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const status = normalizeStatus(searchParams?.status);
  const displayName = getDisplayName(user);

  // Busca tasks do usuário (try/catch para tolerar falha de DB nesta demo)
  // Lista completa de tarefas do usuário autenticado.
  let tasks: { id: number; title: string; completed: boolean; createdAt: Date; userId: number | null }[] = [];
  try {
    tasks = await prisma.task.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
  } catch {
    // falha silenciosa
  }

  // Pré-calcula coleções / contagens para evitar recalcular em cada render.
  const pendingTasks = tasks.filter(t => !t.completed);
  const doneTasks = tasks.filter(t => t.completed);
  const filtered = status === 'pending' ? pendingTasks : status === 'done' ? doneTasks : tasks;

  return (
    <main className="space-y-8 animate-fade-in-up">
      {/* Header ---------------------------------------------------- */}
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent drop-shadow">
            To-Do List
          </h1>
          <form
            action={async () => {
              'use server';
              await logout();
              redirect('/login');
            }}
          >
            <button className="text-xs px-3 py-1 rounded border border-white/20 hover:bg-white/10">Sair</button>
          </form>
        </div>
        
        <p className="text-sm text-neutral-200/80 max-w-prose">
          Olá {displayName}. Organize, acompanhe e conclua suas tarefas.
        </p>
      </header>

      {/* Filtros ---------------------------------------------------- */}
      <StatusFilters
        current={status}
        counts={{ all: tasks.length, pending: pendingTasks.length, done: doneTasks.length }}
      />

      {/* Form de criação ------------------------------------------- */}
  {/* Formulário para criação de novas tarefas (usa Server Action createTask) */}
  <form action={createTask} className="flex gap-2 card-surface p-4 shadow-sm">
        <input
          name="title"
          placeholder="Adicionar nova tarefa..."
          className="input-base flex-1 h-14 text-base px-5"
          required
          maxLength={140}
        />
        <button
          type="submit"
          className="btn-primary px-7 h-14 text-base font-bold shadow-lg hover:scale-105 hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 transition-transform duration-150"
        >
          <span className="inline-block mr-2">➕</span>
          Adicionar
        </button>
      </form>

      {/* Listas conforme filtro ------------------------------------ */}
  {/* Se um filtro específico estiver ativo (pending/done) mostra apenas uma seção */}
  {status !== 'all' && (
        <TaskSection
          title={status === 'done' ? 'Tarefas concluídas' : 'Tarefas pendentes'}
          icon={status === 'done' ? '✅' : '⏳'}
          tasks={filtered as any}
          emptyMessage={
            tasks.length === 0
              ? 'Nenhuma tarefa ainda.'
              : status === 'pending'
              ? 'Nenhuma tarefa pendente.'
              : 'Nenhuma tarefa concluída.'
          }
        />
      )}

  {/* Quando status=all renderiza duas seções independentes */}
  {status === 'all' && (
        <div className="space-y-8">
          <TaskSection
            title="Pendentes"
            icon="⏳"
            tasks={pendingTasks as any}
            emptyMessage="Nenhuma tarefa pendente."
          />
          <TaskSection
            title="Concluídas"
            icon="✅"
            tasks={doneTasks as any}
            emptyMessage="Nenhuma tarefa concluída."
          />
        </div>
      )}

      {/* Footer ----------------------------------------------------- */}
      <footer className="mt-12 relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-neutral-900/60 via-neutral-900/30 to-blue-900/20 p-6 backdrop-blur shadow-inner">
        <div className="absolute inset-0 pointer-events-none select-none [mask-image:radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_70%)]" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium tracking-tight text-blue-200/90">Feito com foco em clareza e UX</p>
            <p className="text-[11px] text-neutral-400">
              Iraquian Rodrigues © {new Date().getFullYear()} — Código, design e arquitetura.
            </p>
          </div>

          {/* Contadores removidos conforme solicitação: mantido footer mais minimalista */}

          <nav className="flex gap-4 text-[11px] text-neutral-400">
           
            {/* Links externos para perfis públicos */}
            <a
              href="https://github.com/IraquianRodrigues"
              target="_blank"
              className="hover:text-blue-300 transition"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/iraquiamrodrigues"
              target="_blank"
              className="hover:text-blue-300 transition"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
