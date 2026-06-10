'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Clock, CheckCircle, ChevronRight, Plus, Trash2,
  BellRing, BarChart3, ArrowRight, UserPlus, RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '../components/ui/Toast';
import StatusBadge from '../components/ui/StatusBadge';
import MetricCard from '../components/ui/MetricCard';
import {
  getInitialQueue, saveQueue, getAttendedToday, incrementAttended,
  incrementTicketCounter, QueueEntry, ESTABLISHMENTS
} from '../lib/store';

function AddClientModal({ onAdd, onClose, estId }: { onAdd: (name: string) => void; onClose: () => void; estId: string }) {
  const [name, setName] = useState('');
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Adicionar cliente</h3>
        <input type="text" value={name} onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && name.trim() && onAdd(name)}
          placeholder="Nome do cliente" autoFocus
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4" />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancelar</button>
          <button onClick={() => name.trim() && onAdd(name)} disabled={!name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
            Adicionar
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function PainelPage() {
  const { toast } = useToast();
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [attended, setAttended] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [activeEst, setActiveEst] = useState(ESTABLISHMENTS[0].id);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load on mount
  useEffect(() => {
    const q = getInitialQueue();
    setQueue(q);
    setAttended(getAttendedToday());
    setIsLoaded(true);
  }, []);

  const activeQueue = queue.filter(e => e.establishment === activeEst && e.status === 'waiting');
  const calledQueue = queue.filter(e => e.establishment === activeEst && e.status === 'called');
  const selectedEst = ESTABLISHMENTS.find(e => e.id === activeEst)!;
  const avgWait = activeQueue.length * selectedEst.avgServiceTime;

  const callNext = useCallback(() => {
    const waiting = queue.filter(e => e.establishment === activeEst && e.status === 'waiting');
    if (waiting.length === 0) {
      toast('Fila vazia', 'warning', 'Não há clientes aguardando');
      return;
    }
    const next = waiting.sort((a, b) => a.position - b.position)[0];
    const updated = queue.map(e =>
      e.id === next.id ? { ...e, status: 'called' as const, calledAt: Date.now() } : e
    );
    setQueue(updated);
    saveQueue(updated);
    toast(`${next.name} chamado!`, 'info', `Senha ${next.ticket}`);
  }, [queue, activeEst, toast]);

  const confirmAttended = useCallback((entry: QueueEntry) => {
    const updated = queue.map(e =>
      e.id === entry.id ? { ...e, status: 'attended' as const, attendedAt: Date.now() } : e
    );
    // Re-number positions
    let pos = 1;
    const renumbered = updated.map(e => {
      if (e.establishment === activeEst && e.status === 'waiting') return { ...e, position: pos++ };
      return e;
    });
    setQueue(renumbered);
    saveQueue(renumbered);
    incrementAttended();
    setAttended(a => a + 1);
    toast(`${entry.name} atendido`, 'success', 'Atendimento concluído');
  }, [queue, activeEst, toast]);

  const removeClient = useCallback((entry: QueueEntry) => {
    const updated = queue.map(e =>
      e.id === entry.id ? { ...e, status: 'removed' as const } : e
    );
    let pos = 1;
    const renumbered = updated.map(e => {
      if (e.establishment === activeEst && e.status === 'waiting') return { ...e, position: pos++ };
      return e;
    });
    setQueue(renumbered);
    saveQueue(renumbered);
    toast(`${entry.name} removido`, 'warning');
  }, [queue, activeEst, toast]);

  const addClient = useCallback((name: string) => {
    const waiting = queue.filter(e => e.establishment === activeEst && e.status === 'waiting');
    const ticket = incrementTicketCounter();
    const newEntry: QueueEntry = {
      id: `manual-${Date.now()}`,
      name: name.trim(),
      ticket,
      position: waiting.length + 1,
      status: 'waiting',
      joinedAt: Date.now(),
      estimatedWait: (waiting.length + 1) * selectedEst.avgServiceTime,
      establishment: activeEst,
    };
    const updated = [...queue, newEntry];
    setQueue(updated);
    saveQueue(updated);
    setShowModal(false);
    toast(`${name} adicionado à fila`, 'success', `Senha ${ticket}`);
  }, [queue, activeEst, selectedEst, toast]);

  const resetQueue = useCallback(() => {
    const cleared = queue.filter(e => e.establishment !== activeEst || e.status === 'attended');
    setQueue(cleared);
    saveQueue(cleared);
    toast('Fila limpa', 'info');
  }, [queue, activeEst, toast]);

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center">
      <RefreshCw size={24} className="animate-spin text-blue-600" />
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-20">
      <AnimatePresence>{showModal && <AddClientModal onAdd={addClient} onClose={() => setShowModal(false)} estId={activeEst} />}</AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Painel do Estabelecimento</h1>
            <p className="text-gray-500 text-sm mt-0.5">Gerencie sua fila em tempo real</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              <UserPlus size={14} /> Adicionar cliente
            </button>
            <Link href="/analytics"
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
              <BarChart3 size={14} /> Analytics
            </Link>
          </div>
        </div>

        {/* Est tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 no-scrollbar">
          {ESTABLISHMENTS.map(est => (
            <button key={est.id} onClick={() => setActiveEst(est.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all
                ${activeEst === est.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <span>{est.icon}</span> {est.name}
            </button>
          ))}
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard label="Na fila agora" value={activeQueue.length} icon={<Users size={16} />} color="blue" trend={12} />
          <MetricCard label="Atendidos hoje" value={attended} icon={<CheckCircle size={16} />} color="green" trend={8} />
          <MetricCard label="Espera média" value={`${avgWait}min`} icon={<Clock size={16} />} color="yellow" />
          <MetricCard label="Chamados agora" value={calledQueue.length} icon={<BellRing size={16} />} color="purple" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Queue list */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">Fila ativa</h2>
              <div className="flex gap-2">
                <button onClick={callNext}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors">
                  <BellRing size={12} /> Chamar próximo
                </button>
                <button onClick={resetQueue} title="Limpar fila"
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            {activeQueue.length === 0 && calledQueue.length === 0 ? (
              <div className="py-16 text-center">
                <Users size={32} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">Fila vazia</p>
                <p className="text-gray-300 text-sm mt-1">Adicione clientes ou aguarde entradas</p>
                <button onClick={() => setShowModal(true)}
                  className="mt-4 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 mx-auto">
                  <Plus size={14} /> Adicionar primeiro cliente
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                <AnimatePresence>
                  {/* Called clients first */}
                  {calledQueue.map(entry => (
                    <motion.div key={entry.id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      className="flex items-center gap-4 px-5 py-4 bg-blue-50">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                        <BellRing size={14} />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{entry.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Senha {entry.ticket} · Chamado</p>
                      </div>
                      <StatusBadge status="called" />
                      <button onClick={() => confirmAttended(entry)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700">
                        <CheckCircle size={11} /> Confirmar
                      </button>
                    </motion.div>
                  ))}

                  {/* Waiting clients */}
                  {activeQueue.sort((a, b) => a.position - b.position).map((entry, i) => (
                    <motion.div key={entry.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className={`flex items-center gap-4 px-5 py-4 ${i === 0 ? 'bg-yellow-50/50' : ''}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm
                        ${i === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                        {entry.position}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{entry.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Senha {entry.ticket} · ~{entry.position * selectedEst.avgServiceTime} min
                        </p>
                      </div>
                      <StatusBadge status="waiting" />
                      <div className="flex gap-1">
                        {i === 0 && (
                          <button onClick={callNext}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Chamar">
                            <BellRing size={14} />
                          </button>
                        )}
                        <button onClick={() => removeClient(entry)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Remover">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Next client highlight */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">Próximo a chamar</p>
              {activeQueue.length > 0 ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-xl">
                      {activeQueue[0].name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{activeQueue[0].name}</p>
                      <p className="text-xs text-gray-500">Senha {activeQueue[0].ticket}</p>
                    </div>
                  </div>
                  <button onClick={callNext}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                    <BellRing size={14} /> Chamar agora
                    <ArrowRight size={14} />
                  </button>
                </>
              ) : (
                <p className="text-sm text-gray-400 text-center py-2">Fila vazia</p>
              )}
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">Ações rápidas</p>
              <div className="space-y-2">
                <button onClick={() => setShowModal(true)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Plus size={13} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Adicionar cliente manual</span>
                </button>
                <button onClick={callNext}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left">
                  <div className="w-7 h-7 rounded-lg bg-yellow-50 flex items-center justify-center">
                    <BellRing size={13} className="text-yellow-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Chamar próximo</span>
                </button>
                <Link href="/analytics"
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left">
                  <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center">
                    <BarChart3 size={13} className="text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Ver analytics</span>
                </Link>
              </div>
            </div>

            {/* Today's summary */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white">
              <p className="text-blue-200 text-xs font-medium uppercase tracking-wide mb-3">Resumo de hoje</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-blue-200 text-sm">Atendimentos</span>
                  <span className="font-bold">{attended}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-200 text-sm">Na fila agora</span>
                  <span className="font-bold">{activeQueue.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-200 text-sm">Espera média</span>
                  <span className="font-bold">{activeQueue.length > 0 ? `${avgWait}min` : '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
