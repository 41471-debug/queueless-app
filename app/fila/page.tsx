'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Clock, Hash, CheckCircle, Loader2, QrCode, ChevronDown, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '../components/ui/Toast';
import { getInitialQueue, saveQueue, incrementTicketCounter, ESTABLISHMENTS, QueueEntry } from '../lib/store';

type Step = 'form' | 'waiting' | 'done';

function QRCodeDisplay({ establishment }: { establishment: string }) {
  // Generate a simple SVG QR-like pattern as placeholder
  const grid = Array.from({ length: 21 }, (_, row) =>
    Array.from({ length: 21 }, (_, col) => {
      // Corner squares
      if ((row < 7 && col < 7) || (row < 7 && col > 13) || (row > 13 && col < 7)) return 1;
      // Inner corners
      if ((row >= 2 && row <= 4 && col >= 2 && col <= 4) ||
          (row >= 2 && row <= 4 && col >= 16 && col <= 18) ||
          (row >= 16 && row <= 18 && col >= 2 && col <= 4)) return 2;
      // Random fill based on establishment string
      const hash = (establishment.charCodeAt(row % establishment.length) + row * 3 + col * 7) % 3;
      return hash === 0 ? 1 : 0;
    })
  );

  return (
    <div className="bg-white p-3 rounded-xl inline-block border border-gray-100">
      <svg viewBox="0 0 21 21" width="120" height="120">
        {grid.map((row, r) =>
          row.map((cell, c) =>
            cell ? (
              <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1}
                fill={cell === 2 ? '#2563EB' : '#0F172A'} />
            ) : null
          )
        )}
      </svg>
      <p className="text-center text-xs text-gray-400 mt-1 font-mono">QL/{establishment.slice(0, 8).toUpperCase()}</p>
    </div>
  );
}

export default function FilaPage() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [estId, setEstId] = useState(ESTABLISHMENTS[0].id);
  const [myEntry, setMyEntry] = useState<QueueEntry | null>(null);
  const [position, setPosition] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const selectedEst = ESTABLISHMENTS.find(e => e.id === estId)!;

  const joinQueue = async () => {
    if (!name.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    const queue = getInitialQueue().filter(e => e.establishment === estId && e.status === 'waiting');
    const newPos = queue.length + 1;
    const ticket = incrementTicketCounter();
    const entry: QueueEntry = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      ticket,
      position: newPos,
      status: 'waiting',
      joinedAt: Date.now(),
      estimatedWait: newPos * selectedEst.avgServiceTime,
      establishment: estId,
    };

    const allQueue = getInitialQueue();
    allQueue.push(entry);
    saveQueue(allQueue);
    setMyEntry(entry);
    setPosition(newPos);
    setLoading(false);
    setStep('waiting');
    toast(`${name}, você entrou na fila!`, 'success', `Senha ${ticket} · Posição ${newPos}`);
  };

  // Simulate position advancing
  useEffect(() => {
    if (step !== 'waiting' || !myEntry) return;

    const interval = setInterval(() => {
      setPosition(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => {
            setStep('done');
            toast('É sua vez!', 'success', 'Dirija-se ao atendimento');
          }, 500);
          return 1;
        }
        const next = prev - 1;
        if (next === 1) toast('Você é o próximo!', 'warning', `Senha ${myEntry.ticket} — prepare-se`);
        return next;
      });
    }, 6000);

    return () => clearInterval(interval);
  }, [step, myEntry, toast]);

  const estimatedMinutes = position > 0 ? position * selectedEst.avgServiceTime : 0;

  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-20 px-4 pb-12">
      <div className="max-w-lg mx-auto">

        {/* Back link */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft size={14} /> Voltar ao início
        </Link>

        <AnimatePresence mode="wait">

          {/* FORM STEP */}
          {step === 'form' && (
            <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4">
                  <Users size={24} className="text-white" />
                </div>
                <h1 className="text-2xl font-black text-gray-900">Entrar na fila</h1>
                <p className="text-gray-500 text-sm mt-1">Sem filas físicas. Sem espera desnecessária.</p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Seu nome</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && joinQueue()}
                    placeholder="Ex: João Silva"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* Establishment */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Estabelecimento</label>
                  <div className="relative">
                    <select
                      value={estId}
                      onChange={e => setEstId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white cursor-pointer"
                    >
                      {ESTABLISHMENTS.filter(e => e.isOpen).map(est => (
                        <option key={est.id} value={est.id}>{est.icon} {est.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Est info */}
                <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">Tempo médio por atendimento</p>
                    <p className="text-sm font-bold text-gray-800">{selectedEst.avgServiceTime} minutos</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Status</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Aberto
                    </span>
                  </div>
                </div>

                {/* QR toggle */}
                <button onClick={() => setShowQR(!showQR)}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                  <QrCode size={14} />
                  {showQR ? 'Ocultar' : 'Mostrar'} QR Code para este estabelecimento
                </button>

                {showQR && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col items-center gap-2">
                    <QRCodeDisplay establishment={estId} />
                    <p className="text-xs text-gray-400 text-center">Escaneie para entrar na fila pelo celular</p>
                  </motion.div>
                )}

                <button
                  onClick={joinQueue}
                  disabled={!name.trim() || loading}
                  className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Entrando...</> : 'Entrar na fila →'}
                </button>
              </div>
            </motion.div>
          )}

          {/* WAITING STEP */}
          {step === 'waiting' && myEntry && (
            <motion.div key="waiting" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <div className="text-center mb-6">
                <h1 className="text-2xl font-black text-gray-900">Você está na fila</h1>
                <p className="text-gray-500 text-sm mt-1">{selectedEst.icon} {selectedEst.name}</p>
              </div>

              {/* Ticket */}
              <div className="bg-blue-600 rounded-2xl p-6 text-center mb-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{
                  backgroundImage: 'radial-gradient(circle at 80% 20%, white 0%, transparent 50%)'
                }} />
                <p className="text-blue-200 text-xs font-medium uppercase tracking-wider mb-2">Sua senha</p>
                <motion.p
                  className="text-6xl font-black text-white"
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  {myEntry.ticket}
                </motion.p>
                <p className="text-blue-200 text-xs mt-2">{myEntry.name}</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center mx-auto mb-2">
                    <Hash size={14} className="text-blue-600" />
                  </div>
                  <motion.p key={position} initial={{ scale: 1.3, color: '#2563EB' }} animate={{ scale: 1, color: '#111827' }}
                    className="text-2xl font-black text-gray-900">{position}º</motion.p>
                  <p className="text-xs text-gray-400">posição</p>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
                  <div className="w-8 h-8 rounded-lg bg-yellow-50 flex items-center justify-center mx-auto mb-2">
                    <Users size={14} className="text-yellow-600" />
                  </div>
                  <motion.p key={`ahead-${position}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                    className="text-2xl font-black text-gray-900">{Math.max(0, position - 1)}</motion.p>
                  <p className="text-xs text-gray-400">na frente</p>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center mx-auto mb-2">
                    <Clock size={14} className="text-green-600" />
                  </div>
                  <motion.p key={`time-${estimatedMinutes}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                    className="text-2xl font-black text-gray-900">~{estimatedMinutes}</motion.p>
                  <p className="text-xs text-gray-400">min</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-gray-700">Progresso na fila</p>
                  <p className="text-xs text-gray-400">Atualiza automaticamente</p>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-600 rounded-full"
                    animate={{ width: `${Math.max(10, 100 - (position / 6) * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <p className="text-xs text-gray-400">Entrou</p>
                  <p className="text-xs text-blue-600 font-medium">{position === 1 ? 'Próximo!' : `${position - 1} à frente`}</p>
                  <p className="text-xs text-gray-400">Atendido</p>
                </div>
              </div>

              <p className="text-center text-xs text-gray-400 mt-4">
                💡 Você receberá uma notificação quando for sua vez
              </p>
            </motion.div>
          )}

          {/* DONE STEP */}
          {step === 'done' && myEntry && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
              <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center shadow-lg">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: 3, duration: 0.5 }}
                  className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle size={44} className="text-green-600" />
                </motion.div>
                <h1 className="text-4xl font-black text-gray-900 mb-2">É sua vez!</h1>
                <p className="text-gray-500 mb-2">Senha <span className="font-bold text-gray-800">{myEntry?.ticket}</span></p>
                <p className="text-gray-500 text-sm mb-8">Dirija-se ao balcão de atendimento</p>

                <div className="bg-green-50 rounded-2xl p-4 mb-8">
                  <p className="text-sm font-semibold text-green-800">{selectedEst.icon} {selectedEst.name}</p>
                  <p className="text-xs text-green-600 mt-0.5">Aguarda você no atendimento</p>
                </div>

                <button onClick={() => { setStep('form'); setMyEntry(null); setName(''); }}
                  className="w-full py-3 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-800 transition-colors">
                  Nova fila
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
}
