// QueueLess - Global State Store (no backend needed)
export type QueueStatus = 'waiting' | 'called' | 'attended' | 'removed';

export interface QueueEntry {
  id: string;
  name: string;
  ticket: string;
  position: number;
  status: QueueStatus;
  joinedAt: number;
  calledAt?: number;
  attendedAt?: number;
  estimatedWait: number; // minutes
  establishment: string;
}

export interface Establishment {
  id: string;
  name: string;
  category: string;
  icon: string;
  avgServiceTime: number; // minutes
  isOpen: boolean;
}

export const ESTABLISHMENTS: Establishment[] = [
  { id: 'bar-premium', name: 'Barbearia Premium', category: 'Barbearia', icon: '✂️', avgServiceTime: 25, isOpen: true },
  { id: 'clinica-vita', name: 'Clínica Vita', category: 'Clínica', icon: '🏥', avgServiceTime: 30, isOpen: true },
  { id: 'restaurante-sabor', name: 'Restaurante Sabor', category: 'Restaurante', icon: '🍽️', avgServiceTime: 45, isOpen: true },
  { id: 'mercado-central', name: 'Mercado Central', category: 'Mercado', icon: '🛒', avgServiceTime: 12, isOpen: true },
];

const MOCK_QUEUE_BASE: Omit<QueueEntry, 'id' | 'joinedAt'>[] = [
  { name: 'Carlos Mendes', ticket: 'A001', position: 1, status: 'waiting', estimatedWait: 5, establishment: 'bar-premium' },
  { name: 'Ana Souza', ticket: 'A002', position: 2, status: 'waiting', estimatedWait: 10, establishment: 'bar-premium' },
  { name: 'Roberto Lima', ticket: 'A003', position: 3, status: 'waiting', estimatedWait: 15, establishment: 'bar-premium' },
  { name: 'Maria Costa', ticket: 'A004', position: 4, status: 'waiting', estimatedWait: 20, establishment: 'bar-premium' },
  { name: 'João Ferreira', ticket: 'A005', position: 5, status: 'waiting', estimatedWait: 25, establishment: 'bar-premium' },
];

export function getInitialQueue(): QueueEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem('queueless_queue');
    if (saved) return JSON.parse(saved);
  } catch {}
  
  const now = Date.now();
  return MOCK_QUEUE_BASE.map((entry, i) => ({
    ...entry,
    id: `mock-${i}`,
    joinedAt: now - (MOCK_QUEUE_BASE.length - i) * 5 * 60 * 1000,
  }));
}

export function saveQueue(queue: QueueEntry[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('queueless_queue', JSON.stringify(queue));
}

export function getTicketCounter(): number {
  if (typeof window === 'undefined') return 6;
  const val = localStorage.getItem('queueless_ticket_counter');
  return val ? parseInt(val) : 6;
}

export function incrementTicketCounter(): string {
  const current = getTicketCounter();
  const next = current + 1;
  if (typeof window !== 'undefined') {
    localStorage.setItem('queueless_ticket_counter', String(next));
  }
  return `A${String(next).padStart(3, '0')}`;
}

export function getAttendedToday(): number {
  if (typeof window === 'undefined') return 0;
  const val = localStorage.getItem('queueless_attended_today');
  return val ? parseInt(val) : 14;
}

export function incrementAttended() {
  const current = getAttendedToday();
  if (typeof window !== 'undefined') {
    localStorage.setItem('queueless_attended_today', String(current + 1));
  }
}

// Analytics mock data
export const ANALYTICS_DATA = {
  hourlyVolume: [
    { hour: '08h', atendimentos: 3 },
    { hour: '09h', atendimentos: 8 },
    { hour: '10h', atendimentos: 12 },
    { hour: '11h', atendimentos: 15 },
    { hour: '12h', atendimentos: 22 },
    { hour: '13h', atendimentos: 18 },
    { hour: '14h', atendimentos: 10 },
    { hour: '15h', atendimentos: 14 },
    { hour: '16h', atendimentos: 19 },
    { hour: '17h', atendimentos: 21 },
    { hour: '18h', atendimentos: 16 },
    { hour: '19h', atendimentos: 9 },
  ],
  weeklyData: [
    { dia: 'Seg', atendimentos: 45, espera: 12 },
    { dia: 'Ter', atendimentos: 52, espera: 10 },
    { dia: 'Qua', atendimentos: 61, espera: 8 },
    { dia: 'Qui', atendimentos: 58, espera: 9 },
    { dia: 'Sex', atendimentos: 78, espera: 14 },
    { dia: 'Sáb', atendimentos: 92, espera: 18 },
    { dia: 'Dom', atendimentos: 38, espera: 7 },
  ],
  metrics: {
    totalToday: 67,
    avgWait: 11.4,
    satisfaction: 94,
    noShow: 6.2,
    peakHour: '12h–13h',
    avgServiceTime: 22,
  }
};
