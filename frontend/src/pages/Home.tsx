import { Link } from 'react-router-dom'
import { Trophy, Swords, Users, BarChart2, ChevronRight, Star, Crown } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { torneioApi, estatisticaApi } from '../services/api'
import type { TorneioListItem, EstatisticaJogador, EstatisticaComandante } from '../types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const statusLabel: Record<string, string> = {
  Aberto: 'Aberto', EmAndamento: 'Em Andamento', Finalizado: 'Finalizado', Cancelado: 'Cancelado'
}
const statusColor: Record<string, string> = {
  Aberto: '#10b981', EmAndamento: '#f59e0b', Finalizado: '#6b7280', Cancelado: '#ef4444'
}

export default function Home() {
  const { data: torneiosRes } = useQuery({
    queryKey: ['torneios-home'],
    queryFn: () => torneioApi.listar({ status: 'Aberto' })
  })
  const { data: rankJogadores } = useQuery({
    queryKey: ['rank-jogadores'],
    queryFn: () => estatisticaApi.jogadores(5)
  })
  const { data: rankComandantes } = useQuery({
    queryKey: ['rank-comandantes'],
    queryFn: () => estatisticaApi.comandantes(5)
  })

  const torneios: TorneioListItem[] = torneiosRes?.data?.slice(0, 4) ?? []
  const jogadores: EstatisticaJogador[] = rankJogadores?.data ?? []
  const comandantes: EstatisticaComandante[] = rankComandantes?.data ?? []

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4 text-center"
        style={{ background: 'linear-gradient(135deg, #0f0a1e 0%, #1a0a3e 50%, #0f0a1e 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(#7c3aed 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-6"
            style={{ background: '#1a1030', border: '1px solid #2d1f4e', color: '#a78bfa' }}>
            <Star size={14} /> Plataforma #1 de Torneios Commander no Brasil
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6" style={{ color: '#e2e8f0' }}>
            Commander<span style={{ color: '#7c3aed' }}>Hub</span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Organize, gerencie e participe de torneios de Magic: The Gathering Commander com pareamento inteligente, classificações em tempo real e muito mais.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/torneios" className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
              style={{ background: '#7c3aed', color: 'white' }}>
              <Swords size={20} /> Ver Torneios
            </Link>
            <Link to="/torneios/novo" className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
              style={{ background: 'transparent', border: '2px solid #7c3aed', color: '#a78bfa' }}>
              <Trophy size={20} /> Criar Torneio
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-8" style={{ background: '#1a1030', borderTop: '1px solid #2d1f4e', borderBottom: '1px solid #2d1f4e' }}>
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: <Trophy size={24} />, label: 'Torneios', value: torneios.length > 0 ? `${torneios.length}+` : '0' },
            { icon: <Users size={24} />, label: 'Jogadores', value: `${jogadores.length * 10}+` },
            { icon: <Swords size={24} />, label: 'Partidas', value: '1000+' },
            { icon: <Crown size={24} />, label: 'Comandantes', value: `${comandantes.length}+` },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div style={{ color: '#7c3aed' }}>{s.icon}</div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-slate-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Tournaments */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Swords size={22} style={{ color: '#7c3aed' }} /> Próximos Torneios
            </h2>
            <Link to="/torneios" className="flex items-center gap-1 text-sm" style={{ color: '#7c3aed' }}>
              Ver todos <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-4">
            {torneios.length === 0 ? (
              <div className="text-center py-12 rounded-xl" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
                <Trophy size={48} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
                <p className="text-slate-400">Nenhum torneio aberto no momento</p>
                <Link to="/torneios/novo" className="mt-4 inline-block px-6 py-2 rounded-lg text-sm"
                  style={{ background: '#7c3aed', color: 'white' }}>
                  Criar primeiro torneio
                </Link>
              </div>
            ) : torneios.map((t) => (
              <Link key={t.id} to={`/torneios/${t.id}`}
                className="flex gap-4 p-4 rounded-xl transition-all hover:scale-[1.01]"
                style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
                <div className="w-16 h-16 rounded-lg flex-shrink-0 flex items-center justify-center"
                  style={{ background: '#2d1f4e' }}>
                  {t.imagemUrl
                    ? <img src={t.imagemUrl} alt={t.nome} className="w-full h-full object-cover rounded-lg" />
                    : <Trophy size={28} style={{ color: '#7c3aed' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-white truncate">{t.nome}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: `${statusColor[t.status]}20`, color: statusColor[t.status] }}>
                      {statusLabel[t.status]}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">{t.organizadorNome}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span>{format(new Date(t.dataHora), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}</span>
                    <span>•</span>
                    <span>{t.totalParticipantes} jogadores</span>
                    <span>•</span>
                    <span>{t.tipo}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Rankings */}
        <div className="space-y-6">
          {/* Top Players */}
          <div className="rounded-xl p-5" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Trophy size={18} style={{ color: '#f59e0b' }} /> Top Jogadores
            </h3>
            {jogadores.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Ainda sem dados</p>
            ) : jogadores.map((j, idx) => (
              <div key={j.usuarioId} className="flex items-center gap-3 py-2" style={{ borderBottom: idx < jogadores.length - 1 ? '1px solid #2d1f4e' : 'none' }}>
                <span className="text-sm font-bold w-6" style={{ color: idx === 0 ? '#f59e0b' : idx === 1 ? '#9ca3af' : idx === 2 ? '#b45309' : '#6b7280' }}>
                  #{idx + 1}
                </span>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: '#2d1f4e', color: '#a78bfa' }}>
                  {j.nomeJogador.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{j.nomeJogador}</p>
                  <p className="text-xs text-slate-500">{j.totalTorneios} torneios • {(j.winRate * 100).toFixed(0)}% win</p>
                </div>
                <span className="text-sm font-bold" style={{ color: '#7c3aed' }}>{j.totalPontos}pts</span>
              </div>
            ))}
            <Link to="/estatisticas" className="block text-center text-xs mt-3" style={{ color: '#7c3aed' }}>
              Ver ranking completo →
            </Link>
          </div>

          {/* Top Commanders */}
          <div className="rounded-xl p-5" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Crown size={18} style={{ color: '#7c3aed' }} /> Top Comandantes
            </h3>
            {comandantes.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Ainda sem dados</p>
            ) : comandantes.map((c, idx) => (
              <div key={c.id} className="flex items-center gap-3 py-2" style={{ borderBottom: idx < comandantes.length - 1 ? '1px solid #2d1f4e' : 'none' }}>
                <span className="text-sm font-bold w-6 text-slate-500">#{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{c.nome}</p>
                  <p className="text-xs text-slate-500">{c.totalJogos} jogos • {(c.taxaVitoria * 100).toFixed(0)}% win</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
