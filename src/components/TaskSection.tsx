import TaskItem from '@/components/TaskItem';
import { Task } from '@prisma/client';

// Propriedades do componente reutilizável para renderizar um bloco de tarefas.
interface TaskSectionProps {
  /** Título exibido no cabeçalho da seção */
  title: string;
  /** Ícone/emoji representativo da seção */
  icon: string;
  /** Lista de tarefas a exibir */
  tasks: Task[];
  /** Mensagem apresentada quando a lista estiver vazia */
  emptyMessage: string;
}

/**
 * Renderiza uma seção de tarefas com título, ícone e lista.
 * Esconde a UL apenas logicamente exibindo mensagem de vazio dentro dela para manter layout consistente.
 */
export function TaskSection({ title, icon, tasks, emptyMessage }: TaskSectionProps) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-blue-300 mb-2 flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </h2>
      <ul className="space-y-2 card-surface p-4">
        {tasks.length === 0 && <li className="text-sm text-neutral-500">{emptyMessage}</li>}
        {tasks.map(t => (
          <TaskItem key={t.id} task={t} />
        ))}
      </ul>
    </section>
  );
}
