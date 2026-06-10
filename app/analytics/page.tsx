'use client';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Clock, Users, CheckCircle, Activity } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import MetricCard from '../components/ui/MetricCard';
import { ANALYTICS_DATA } from '../lib/store';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const { hourlyVolume, weeklyData, metrics } = ANALYTICS_DATA;

const attendanceData = [
  { name: 'Compareceu', value: 93.8, fill: '#22C55E' },
  { name: 'Não compareceu', value: 6.2, fill: '#EF4444' },
];

const customTooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '8px 12px',
  fontSize: '12px',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
};

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload?.length) {
    return (
      <div style={customTooltipStyle}>
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} style={{ color: entry.color }} className="text-xs">
            {entry.name}: <span className="font-bold">{entry.value}{entry.name.includes('min') || entry.name === 'espera' ? ' min' : ''}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-20">
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
            <p className="text-gray-500 text-sm mt-0.5">Insights sobre o fluxo do seu estabelecimento</p>
          </div>
          <div className="flex items-center gap-2">
            <select className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Últimos 7 dias</option>
              <option>Últimos 30 dias</option>
              <option>Este mês</option>
            </select>
            <Link href="/painel" className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">
              <ArrowLeft size={14} /> Painel
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard label="Atendimentos hoje" value={metrics.totalToday} icon={<CheckCircle size={16} />} color="green" trend={14} delay={0} />
          <MetricCard label="Espera média" value={`${metrics.avgWait}min`} icon={<Clock size={16} />} color="yellow" trend={-8} delay={0.05} />
          <MetricCard label="Satisfação" value={`${metrics.satisfaction}%`} icon={<TrendingUp size={16} />} color="blue" trend={3} delay={0.1} />
          <MetricCard label="No-show rate" value={`${metrics.noShow}%`} icon={<Users size={16} />} color="red" trend={-2} delay={0.15} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Hourly chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900">Atendimentos por hora</h3>
                <p className="text-xs text-gray-400 mt-0.5">Pico: {metrics.peakHour}</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Activity size={14} className="text-blue-600" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={hourlyVolume} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="atendimentos" stroke="#2563EB" strokeWidth={2.5} fill="url(#blueGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Weekly bar chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900">Atendimentos semanais</h3>
                <p className="text-xs text-gray-400 mt-0.5">vs. semana anterior</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                <BarChart3 size={14} className="text-green-600" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="atendimentos" fill="#2563EB" radius={[6, 6, 0, 0]} name="atendimentos" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Wait time trend */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900">Tempo médio de espera</h3>
                <p className="text-xs text-gray-400 mt-0.5">Por dia da semana (minutos)</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-yellow-50 flex items-center justify-center">
                <Clock size={14} className="text-yellow-600" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={weeklyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="espera" stroke="#F59E0B" strokeWidth={2.5} dot={{ fill: '#F59E0B', r: 4 }} name="espera" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Summary stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h3 className="font-bold text-gray-900">Resumo do período</h3>

            {[
              { label: 'Horário de pico', value: metrics.peakHour, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Tempo médio de atend.', value: `${metrics.avgServiceTime}min`, color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'Taxa de comparecimento', value: `${100 - metrics.noShow}%`, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Índice de no-show', value: `${metrics.noShow}%`, color: 'text-red-500', bg: 'bg-red-50' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <p className="text-sm text-gray-600">{item.label}</p>
                <span className={`text-sm font-bold px-2.5 py-0.5 rounded-lg ${item.bg} ${item.color}`}>
                  {item.value}
                </span>
              </div>
            ))}

            {/* Attendance donut */}
            <div className="pt-2">
              <p className="text-xs text-gray-400 mb-3">Taxa de comparecimento</p>
              <div className="relative h-3 bg-red-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - metrics.noShow}%` }}
                  transition={{ delay: 0.5, duration: 1.2, ease: 'easeOut' }}
                  className="absolute inset-y-0 left-0 bg-green-500 rounded-full"
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-xs text-green-600 font-medium">{100 - metrics.noShow}% compareceu</span>
                <span className="text-xs text-red-400">{metrics.noShow}% não veio</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
