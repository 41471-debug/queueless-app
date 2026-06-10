'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, RotateCcw, ChevronRight, CheckCircle, Users,
  BellRing, Clock, QrCode, ArrowRight, Zap
} from 'lucide-react';

type DemoStep = 'idle' | 'scan' | 'joined' | 'waiting' | 'advancing' | 'called' | 'done';

interface DemoClient {
  id: string;
  name: string;
  ticket: string;
  position: number;
}

const INITIAL_CLIENTS: DemoClient[] = [
  { id: '1', name: 'Carlos M.', ticket: 'A001', position: 1 },
  { id: '2', name: 'Ana S.', ticket: 'A002', position: 2 },
  { id: '3', name: 'Maria L.', ticket: 'A003', position: 3 },
];

const STEPS_INFO = [
  { key: 'idle', label: 'Pronto para começar', desc: 'Pressione Play para ver a demonstração' },
  { key: 'scan', label: 'Cliente escaneia o QR', desc: 'João entra na fila pela câmera do celular' },
  { key: 'joined', label: 'Fila criada!', desc: 'Senha A004 emitida. 4ª posição na fila.' },
  { key: 'waiting', label: 'Aguardando vez', desc: 'Sistema monitora em tempo real' },
  { key: 'advancing', label: 'Fila avança', desc: 'Clientes são chamados, posição diminui' },
  { key: 'called', label: 'É a vez de João!', desc: 'Notificação enviada para o celular' },
  { key: 'done', label: 'Atendimento concluído', desc: 'Métricas atualizadas automaticamente' },
];

function StepIndicator({ step }: { step: DemoStep }) {
  const stepKeys: DemoStep[] = ['idle', 'scan', 'joined', 'waiting', 'advancing', 'called', 'done'];
  const currentIdx = stepKeys.indexOf(step);
  return (
    <div className="flex items-center gap-1">
      {stepKeys.slice(1).map((s, i) => {
        const idx = i + 1;
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div key={s} className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full transition-all duration-300
              ${done ? 'bg-green-500' : active ? 'bg-blue-600 scale-125' : 'bg-gray-200'}`} />
            {i < 5 && <div className={`w-4 h-0.5 ${done ? 'bg-green-500' : 'bg-gray-200'}`} />}
          </div>
        );
      })}
    </div>
  );
}

function PhoneScreen({ step, position }: { step: DemoStep; position: number }) {
  return (
    <div className="w-56 bg-gray-900 rounded-[2rem] p-2 shadow-2xl">
      <div className="bg-white rounded-[1.5rem] overflow-hidden h-96">
        {/* Status bar */}
        <div className="bg-gray-900 h-6 flex items-center justify-center">
          <div className="w-20 h-4 bg-gray-800 rounded-full" />
        </div>

        <AnimatePresence mode="wait">
          {step === 'idle' || step === 'scan' ? (
            <motion.div key="qr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full p-6 bg-gray-50">
              <div className={`w-32 h-32 bg-white border-2 border-dashed rounded-xl flex items-center justify-center mb-4
                ${step === 'scan' ? 'border-blue-500 animate-pulse' : 'border-gray-200'}`}>
                <QrCode size={48} className={step === 'scan' ? 'text-blue-600' : 'text-gray-300'} />
              </div>
              <p className="text-xs font-semibold text-gray-600 text-center">
                {step === 'scan' ? 'Escaneando...' : 'Aponte para o QR Code'}
              </p>
            </motion.div>
          ) : step === 'joined' ? (
            <motion.div key="joined" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center h-full p-5 text-center bg-blue-600">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3 shadow-lg">
                <span className="text-blue-600 font-black text-lg">A004</span>
              </div>
              <p className="text-white font-black text-2xl">4ª</p>
              <p className="text-blue-200 text-xs">posição na fila</p>
              <div className="mt-4 bg-white/20 rounded-xl px-4 py-2">
                <p className="text-white text-sm font-bold">~20 min</p>
                <p className="text-blue-200 text-xs">estimativa</p>
              </div>
            </motion.div>
          ) : step === 'waiting' || step === 'advancing' ? (
            <motion.div key="waiting" className="flex flex-col h-full bg-white">
              <div className="bg-blue-600 px-4 py-3">
                <p className="text-blue-200 text-xs">Barbearia Premium</p>
                <p className="text-white font-bold text-sm">Senha A004</p>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
                <motion.p key={position} initial={{ scale: 1.4, color: '#2563EB' }} animate={{ scale: 1, color: '#111827' }}
                  className="text-5xl font-black text-gray-900">{position}ª</motion.p>
                <p className="text-gray-400 text-xs mt-1">posição</p>
                <div className="mt-4 w-full bg-gray-100 rounded-full h-2">
                  <motion.div className="bg-blue-600 h-2 rounded-full"
                    animate={{ width: `${Math.max(10, 100 - position * 22)}%` }}
                    transition={{ duration: 0.8 }} />
                </div>
                <p className="text-xs text-gray-400 mt-2">~{position * 5} min</p>
              </div>
            </motion.div>
          ) : step === 'called' ? (
            <motion.div key="called" initial={{ scale: 0.8 }} animate={{ scale: 1 }}
              className="flex flex-col items-center justify-center h-full bg-green-50 text-center p-5">
              <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: 4, duration: 0.5 }}
                className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle size={36} className="text-green-600" />
              </motion.div>
              <p className="text-3xl font-black text-gray-900">É sua vez!</p>
              <p className="text-sm text-gray-500 mt-2">Dirija-se ao atendimento</p>
              <div className="mt-4 bg-green-600 text-white rounded-xl px-4 py-2 text-xs font-semibold">
                A004 · Barbearia Premium
              </div>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full bg-white text-center p-5">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <CheckCircle size={28} className="text-gray-400" />
              </div>
              <p className="font-bold text-gray-700">Atendimento concluído</p>
              <p className="text-xs text-gray-400 mt-1">Obrigado, João!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function PanelPreview({ step, queue, attended }: { step: DemoStep; queue: DemoClient[]; attended: number }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden w-full max-w-sm">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">Painel · Barbearia Premium</p>
          <p className="text-sm font-bold text-gray-800">Fila ao vivo</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Atendidos hoje</p>
          <motion.p key={attended} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
            className="text-sm font-black text-green-600">{attended}</motion.p>
        </div>
      </div>

      <div className="divide-y divide-gray-50">
        <AnimatePresence>
          {queue.map((client, i) => (
            <motion.div key={client.id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className={`flex items-center gap-3 px-4 py-3 ${
                step === 'called' && i === 0 ? 'bg-green-50' : i === 0 ? 'bg-blue-50' : ''
              }`}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold
                ${step === 'called' && i === 0 ? 'bg-green-600 text-white' : i === 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {step === 'called' && i === 0 ? '✓' : client.position}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{client.name}</p>
                <p className="text-xs text-gray-400">{client.ticket}</p>
              </div>
              {step === 'called' && i === 0 && (
                <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                  Chamado ✓
                </span>
              )}
              {step !== 'called' && i === 0 && (
                <button className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg flex items-center gap-1">
                  <BellRing size={10} /> Chamar
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-500">{queue.length} na fila · Próximo: {queue[0]?.name || '—'}</p>
      </div>
    </div>
  );
}

export default function DemoPage() {
  const [step, setStep] = useState<DemoStep>('idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(4);
  const [queue, setQueue] = useState<DemoClient[]>(INITIAL_CLIENTS);
  const [attended, setAttended] = useState(12);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const stepKeys: DemoStep[] = ['idle', 'scan', 'joined', 'waiting', 'advancing', 'called', 'done'];
  const currentIdx = stepKeys.indexOf(step);

  const advance = () => {
    setStep(prev => {
      const idx = stepKeys.indexOf(prev);
      if (idx >= stepKeys.length - 1) return prev;
      const next = stepKeys[idx + 1];

      if (next === 'joined') {
        setQueue([...INITIAL_CLIENTS, { id: '4', name: 'João F.', ticket: 'A004', position: 4 }]);
        setPosition(4);
      }
      if (next === 'advancing') {
        setPosition(2);
        setQueue([INITIAL_CLIENTS[1], INITIAL_CLIENTS[2], { id: '4', name: 'João F.', ticket: 'A004', position: 3 }]);
      }
      if (next === 'called') {
        setPosition(1);
        setQueue([{ id: '4', name: 'João F.', ticket: 'A004', position: 1 }]);
      }
      if (next === 'done') {
        setQueue([]);
        setAttended(a => a + 1);
      }
      return next;
    });
  };

  const reset = () => {
    setIsPlaying(false);
    setStep('idle');
    setPosition(4);
    setQueue(INITIAL_CLIENTS);
    setAttended(12);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setStep(prev => {
          const idx = stepKeys.indexOf(prev);
          if (idx >= stepKeys.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          const next = stepKeys[idx + 1];
          if (next === 'joined') {
            setQueue([...INITIAL_CLIENTS, { id: '4', name: 'João F.', ticket: 'A004', position: 4 }]);
            setPosition(4);
          }
          if (next === 'advancing') {
            setPosition(2);
            setQueue([INITIAL_CLIENTS[1], INITIAL_CLIENTS[2], { id: '4', name: 'João F.', ticket: 'A004', position: 3 }]);
          }
          if (next === 'called') {
            setPosition(1);
            setQueue([{ id: '4', name: 'João F.', ticket: 'A004', position: 1 }]);
          }
          if (next === 'done') {
            setQueue([]);
            setAttended(a => a + 1);
          }
          return next;
        });
      }, 2800);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying]);

  const currentStepInfo = STEPS_INFO.find(s => s.key === step) || STEPS_INFO[0];

  return (
    <main className="min-h-screen bg-[#0F172A] pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10 pt-4">
          <div className="inline-flex items-center gap-2 bg-blue-900/50 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-4 border border-blue-800">
            <Zap size={12} /> Demonstração interativa para investidores
          </div>
          <h1 className="text-4xl font-black text-white mb-2">QueueLess em ação</h1>
          <p className="text-slate-400 text-lg">Do QR Code ao atendimento — veja o fluxo completo</p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-10">
          <button onClick={reset}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 flex items-center justify-center transition-colors">
            <RotateCcw size={16} />
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">
            {isPlaying ? <><Pause size={16} /> Pausar</> : <><Play size={16} /> {step === 'idle' ? 'Iniciar Demo' : 'Continuar'}</>}
          </button>
          {!isPlaying && step !== 'done' && step !== 'idle' && (
            <button onClick={advance}
              className="flex items-center gap-2 px-5 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors border border-white/10">
              Próximo <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Step progress */}
        <div className="flex justify-center mb-8">
          <StepIndicator step={step} />
        </div>

        {/* Current step label */}
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="text-center mb-10">
            <p className="text-xl font-bold text-white">{currentStepInfo.label}</p>
            <p className="text-slate-400 text-sm mt-1">{currentStepInfo.desc}</p>
          </motion.div>
        </AnimatePresence>

        {/* Main demo area */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-10">
          {/* Phone */}
          <div className="flex flex-col items-center gap-3">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">📱 Cliente</p>
            <PhoneScreen step={step} position={position} />
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              {step === 'joined' || step === 'called' ? (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="px-3 py-1.5 bg-blue-600 rounded-full">
                  <p className="text-white text-xs font-semibold">
                    {step === 'joined' ? 'Fila criada!' : 'Notificado!'}
                  </p>
                </motion.div>
              ) : (
                <ArrowRight size={20} className="text-slate-600" />
              )}
            </div>
          </div>

          {/* Panel */}
          <div className="flex flex-col items-center gap-3">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">🏢 Estabelecimento</p>
            <PanelPreview step={step} queue={queue} attended={attended} />
          </div>
        </div>

        {/* Bottom stats */}
        {step === 'done' && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Cliente atendido', value: 'João F.', icon: '✓', color: 'text-green-400' },
              { label: 'Tempo de espera', value: '14 min', icon: '⏱', color: 'text-yellow-400' },
              { label: 'Total hoje', value: '13 atend.', icon: '📊', color: 'text-blue-400' },
              { label: 'Satisfação', value: '⭐⭐⭐⭐⭐', icon: '', color: 'text-yellow-400' },
            ].map(item => (
              <div key={item.label} className="bg-white/5 rounded-2xl border border-white/10 p-5 text-center">
                <p className={`text-2xl font-black ${item.color}`}>{item.value}</p>
                <p className="text-slate-400 text-xs mt-1">{item.label}</p>
              </div>
            ))}
          </motion.div>
        )}

        {step === 'done' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="text-center mt-8">
            <p className="text-slate-400 mb-4">Experimente você mesmo</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="/fila" className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
                Entrar na fila →
              </a>
              <button onClick={reset} className="flex items-center gap-2 bg-white/10 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 border border-white/10 transition-colors">
                <RotateCcw size={14} /> Ver novamente
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
