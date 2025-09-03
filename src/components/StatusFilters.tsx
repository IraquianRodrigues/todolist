import Link from 'next/link';

// Propriedades aceitas pelo componente de filtros de status.
interface StatusFiltersProps {
  /** Status selecionado atualmente */
  current: 'all' | 'pending' | 'done';
  /** Contagens pré-computadas para evitar recalcular dentro do componente */
  counts: { all: number; pending: number; done: number };
}

/**
 * Renderiza a barra de filtros (Todas / Pendentes / Concluídas).
 * Cada item é um link que altera a querystring sem rolagem brusca (scroll=false).
 */
export function StatusFilters({ current, counts }: StatusFiltersProps) {
  const items: { key: 'all' | 'pending' | 'done'; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: counts.all },
    { key: 'pending', label: 'Pendentes', count: counts.pending },
    { key: 'done', label: 'Concluídas', count: counts.done }
  ];
  return (
    <nav className="flex gap-2 text-xs font-medium" aria-label="Filtro de status">
      {items.map(({ key, label, count }) => {
        const active = current === key;
        return (
          <Link
            key={key}
            href={key === 'all' ? '/' : `/?status=${key}`}
            scroll={false}
            prefetch={false}
            className={`rounded-full border px-3 py-1 transition backdrop-blur text-xs ${
              active
                ? 'chip-filter-active shadow-lg ring-1 ring-blue-400/40'
                : 'bg-white/10 dark:bg-neutral-900/40 border-white/15 hover:bg-white/20'
            }`}
          >
            {label}
            <span className="ml-1 opacity-70">{count}</span>
          </Link>
        );
      })}
    </nav>
  );
}
