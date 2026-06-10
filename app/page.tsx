'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Clock, Bell, BarChart3, Users, CheckCircle, Play, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

const DEMO_QUEUE = [
  { name: 'Carlos M.', ticket: 'A012', wait: '8 min', pos: 1 },
  { name: 'Ana S.', ticket: 'A013', wait: '13 min', pos: 2 },
  { name: 'Roberto L.', ticket: 'A014', wait: '18 min', pos: 3 },
  { name: 'Maria C.', ticket: 'A015', wait: '23 min', pos: 4 },
];

const FEATURES = [
  { icon: Zap, title: 'Entrada instantânea', desc: 'QR Code ou link — sem app, sem cadastro obrigatório.', color: 'blue' },
  { icon: Bell, title: 'Notificação em tempo real', desc: 'Cliente sabe exatamente quando será chamado.', color: 'green' },
  { icon: BarChart3, title: 'Analytics completo', desc: 'Horários de pico, tempo médio, taxa de comparecimento.', color: 'purple' },
  { icon: Users, title: 'Multi-estabelecimento', desc: 'Gerencie várias unidades em um único painel.', color: 'yellow' },
];

const SEGMENTS = ['🍽️ Restaurantes','🏥 Clínicas','✂️ Barbearias','🛒 Mercados','💊 Farmácias'];

const colorMap = { blue:'bg-blue-50 text-blue-600', green:'bg-green-50 text-green-600', purple:'bg-purple-50 text-purple-600', yellow:'bg-yellow-50 text-yellow-600' };

function LiveQueuePreview() {
  const [called, setCalled] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCalled(p => (p + 1) % DEMO_QUEUE.length), 2500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden w-full max-w-sm">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Barbearia Premium</p>
          <p className="text-sm font-semibold text-gray-800">Fila ao vivo</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          Aberto
        </span>
      </div>
      <div className="divide-y divide-gray-50">
        {DEMO_QUEUE.map((entry, i) => (
          <motion.div key={entry.ticket} animate={{ backgroundColor: i === called ? '#EFF6FF' : '#FFFFFF' }} className="flex items-center gap-3 px-4 py-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${i === called ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>{i + 1}</div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">{entry.name}</p>
              <p className="text-xs text-gray-400">{entry.ticket} · {entry.wait}</p>
            </div>
            {i === called && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Chamado</motion.span>
            )}
          </motion.div>
        ))}
      </div>
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex items-center justify-between">
        <p className="text-xs text-gray-500">4 na fila · ~13 min médio</p>
        <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">Próximo <ChevronRight size={12} /></button>
      </div>
    </div>
  );
}

function ClientPreview() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % 3), 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden w-full max-w-xs">
      <div className="bg-blue-600 px-4 py-3">
        <p className="text-blue-200 text-xs">QueueLess · Barbearia Premium</p>
        <p className="text-white font-bold text-sm mt-0.5">Sua senha digital</p>
      </div>
      <div className="p-5 text-center">
        <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl font-black text-blue-600">A013</span>
        </div>
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {step < 2 ? (
            <>
              <p className="text-4xl font-black text-gray-900">{step === 0 ? '3ª' : '1ª'}</p>
              <p className="text-sm text-gray-500 mt-1">posição na fila</p>
              <div className="mt-4 bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400">Tempo estimado</p>
                <p className="text-xl font-bold text-gray-900">{step === 0 ? '~18 min' : '~5 min'}</p>
              </div>
            </>
          ) : (
            <div className="py-2">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                <CheckCircle size={28} className="text-green-600" />
              </div>
              <p className="text-xl font-black text-green-600">É sua vez!</p>
              <p className="text-sm text-gray-500 mt-1">Dirija-se ao atendimento</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <section className="pt-28 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-blue-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  Fila digital em tempo real
                </span>
                <h1 className="text-5xl lg:text-6xl font-black text-gray-900 leading-[1.05] tracking-tight">
                  Sua fila anda<br /><span className="text-blue-600">antes de você</span><br />chegar.
                </h1>
                <p className="mt-6 text-lg text-gray-500 max-w-md leading-relaxed">
                  Transforme filas físicas em filas digitais. Clientes entram pelo QR Code, acompanham em tempo real e são notificados.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/fila" className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200">
                    Entrar na fila <ArrowRight size={16} />
                  </Link>
                  <Link href="/painel" className="flex items-center gap-2 bg-white text-gray-700 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors border border-gray-200">
                    <BarChart3 size={16} /> Acessar painel
                  </Link>
                </div>
                <div className="mt-10 flex flex-wrap gap-2">
                  {SEGMENTS.map(s => (
                    <span key={s} className="bg-white border border-gray-200 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full">{s}</span>
                  ))}
                </div>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="flex gap-4 justify-center items-start">
              <div className="mt-8">
                <ClientPreview />
                <p className="text-center text-xs text-gray-400 mt-2">👤 Visão do cliente</p>
              </div>
              <div>
                <LiveQueuePreview />
                <p className="text-center text-xs text-gray-400 mt-2">🏢 Visão do estabelecimento</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-gray-100 bg-white py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '2.4k+', label: 'Estabelecimentos ativos' },
            { value: '18min', label: 'Tempo médio poupado' },
            { value: '94%', label: 'Satisfação do cliente' },
            { value: '0', label: 'Linhas de código para integrar' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-black text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900">Tudo que você precisa</h2>
            <p className="text-gray-500 mt-2">Uma plataforma, múltiplos estabelecimentos</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${colorMap[color as keyof typeof colorMap]}`}>
                  <Icon size={18} />
                </div>
                <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-white border-y border-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900">Como funciona</h2>
            <p className="text-gray-500 mt-2">Três passos para eliminar a fila física</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Cliente escaneia o QR', desc: 'Disponível na entrada do estabelecimento. Sem app, sem cadastro.' },
              { step: '02', title: 'Acompanha em tempo real', desc: 'Vê a posição, o tempo estimado e recebe notificação quando está quase na vez.' },
              { step: '03', title: 'É chamado e atendido', desc: 'Alerta no celular. Estabelecimento confirma o atendimento no painel.' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-sm font-black mx-auto mb-4">{item.step}</div>
                <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-black text-gray-900 mb-4">Veja funcionando agora</h2>
          <p className="text-gray-500 mb-8">Experimente o produto completo. Sem criar conta.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/demo" className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md shadow-blue-200">
              <Play size={16} /> Assistir demonstração
            </Link>
            <Link href="/fila" className="flex items-center gap-2 bg-white text-gray-700 px-8 py-3.5 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 transition-colors">
              Entrar na fila →
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
