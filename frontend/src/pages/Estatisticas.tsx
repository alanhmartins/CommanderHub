import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart2, Trophy, Crown, TrendingUp } from 'lucide-react'
import { estatisticaApi } from '../services/api'
import type { EstatisticaJogador, EstatisticaComandante } from '../types'

export default function Estatisticas() {
  const [tab, setTab] = useState<'jogadores' | 'comandantes'>('jogadores')

  const { data: jogadoresData } = useQuery({
    queryKey: ['estatisticas-jogadores'],
    queryFn: () => estatisticaApi.jogadores(50)
  })
  const { data: comandantesData } = useQuery({
    queryKey: ['estatisticas-comandantes'],
    queryFn: () => estatisticaApi.comandantes(50)
  })

  const jogadores: EstatisticaJogador[] = jogadoresData?.data ?? []
  const comandantes: EstatisticaComandante[] = comandantesData?.data ?? []

  const medalColor = (i: number) =>
    i === 0 ? '#f59e0b' : i === 1 ? '#9ca3af' : i === 2 ? '#b45309' : '#4a3570'

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <BarChart2 size={28} style={{ color: '#7c3aed' }} />
        <h1 className="text-3xl font-bold text-white">Estatísticas Globais</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 p-1 rounded-xl w-fit" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
        {[
          { key: 'jogadores', label: 'Jogadores', icon: <Trophy size={16} /> },
          { key: 'comandantes', label: 'Comandantes', icon: <Crown size={16} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as typeof tab)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === t.key ? '#7c3aed' : 'transparent',
              color: tab === t.key ? 'white' : '#9ca3af'
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'jogadores' && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #2d1f4e' }}>
          <div className="grid gap-0">
            <div className="grid grid-cols-[2rem_1fr_5rem_5rem_5rem_5rem_5rem] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
              style={{ background: '#1a1030', borderBottom: '1px solid #2d1f4e' }}>
              <span>#</span><span>Jogador</span><span className="text-right">Torneios</span>
              <span className="text-right">Vitórias</span><span className="text-right">Pontos</span>
              <span className="text-right">Win%</span><span className="text-right">Títulos</span>
            </div>
            {jogadores.length === 0 ? (
              <div className="text-center py-16" style={{ background: '#0f0a1e' }}>
                <TrendingUp size={48} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
                <p className="text-slate-400">Nenhum dado disponível ainda</p>
                <p className="text-slate-500 text-sm mt-1">Participe de torneios para aparecer no ranking!</p>
              </div>
            ) : jogadores.map((j, i) => (
              <div key={j.usuarioId}
                className="grid grid-cols-[2rem_1fr_5rem_5rem_5rem_5rem_5rem] px-4 py-4 items-center hover:bg-white/5 transition-colors"
                style={{ background: i % 2 === 0 ? '#0f0a1e' : '#110d20', borderBottom: '1px solid #2d1f4e' }}>
                <span className="font-bold text-sm" style={{ color: medalColor(i) }}>
                  {i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}
                </span>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: '#2d1f4e', color: '#a78bfa' }}>
                    {j.nomeJogador.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">{j.nomeJogador}</p>
                    {j.totalTitulos > 0 && <p className="text-yellow-500 text-xs">{'🏆'.repeat(Math.min(j.totalTitulos, 3))}</p>}
                  </div>
                </div>
                <span className="text-right text-slate-300 text-sm">{j.totalTorneios}</span>
                <span className="text-right text-slate-300 text-sm">{j.totalVitorias}</span>
                <span className="text-right font-bold text-sm" style={{ color: '#7c3aed' }}>{j.totalPontos}</span>
                <span className="text-right text-sm" style={{ color: j.winRate > 0.5 ? '#10b981' : '#6b7280' }}>
                  {(j.winRate * 100).toFixed(0)}%
                </span>
                <span className="text-right text-yellow-500 text-sm">{j.totalTitulos}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'comandantes' && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #2d1f4e' }}>
          <div className="grid gap-0">
            <div className="grid grid-cols-[2rem_1fr_5rem_5rem_5rem_5rem] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
              style={{ background: '#1a1030', borderBottom: '1px solid #2d1f4e' }}>
              <span>#</span><span>Comandante</span><span className="text-right">Jogos</span>
              <span className="text-right">Vitórias</span><span className="text-right">Win%</span>
              <span className="text-right">Presença%</span>
            </div>
            {comandantes.length === 0 ? (
              <div className="text-center py-16" style={{ background: '#0f0a1e' }}>
                <Crown size={48} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
                <p className="text-slate-400">Nenhum comandante registrado ainda</p>
              </div>
            ) : comandantes.map((c, i) => (
              <div key={c.id}
                className="grid grid-cols-[2rem_1fr_5rem_5rem_5rem_5rem] px-4 py-4 items-center hover:bg-white/5 transition-colors"
                style={{ background: i % 2 === 0 ? '#0f0a1e' : '#110d20', borderBottom: '1px solid #2d1f4e' }}>
                <span className="font-bold text-sm" style={{ color: medalColor(i) }}>
                  {i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: '#2d1f4e' }}>
                    <Crown size={16} style={{ color: '#7c3aed' }} />
                  </div>
                  <span className="text-white text-sm font-medium">{c.nome}</span>
                </div>
                <span className="text-right text-slate-300 text-sm">{c.totalJogos}</span>
                <span className="text-right text-slate-300 text-sm">{c.totalVitorias}</span>
                <span className="text-right text-sm" style={{ color: c.taxaVitoria > 0.3 ? '#10b981' : '#6b7280' }}>
                  {(c.taxaVitoria * 100).toFixed(0)}%
                </span>
                <span className="text-right text-sm text-slate-400">{(c.taxaPresenca * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
