'use client';

type Status = 'waiting' | 'called' | 'attended' | 'removed';

const config: Record<Status, { label: string; className: string; dot: string }> = {
  waiting: {
    label: 'Aguardando',
    className: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    dot: 'bg-yellow-400',
  },
  called: {
    label: 'Chamado',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  attended: {
    label: 'Atendido',
    className: 'bg-green-50 text-green-700 border-green-200',
    dot: 'bg-green-500',
  },
  removed: {
    label: 'Removido',
    className: 'bg-gray-100 text-gray-500 border-gray-200',
    dot: 'bg-gray-400',
  },
};

export default function StatusBadge({ status }: { status: Status }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${status === 'called' ? 'animate-pulse' : ''}`} />
      {c.label}
    </span>
  );
}
