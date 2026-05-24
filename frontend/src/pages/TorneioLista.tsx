import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Trophy, Search, Filter, Users, Calendar, ChevronRight, Plus } from 'lucide-react'
import { torneioApi } from '../services/api'
import type { TorneioListItem, StatusTorneio, TipoTorneio } from '../types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'

const statusColor: Record<string, string> = {
  Aberto: '#10b981', EmAndamento: '#f59e0b', Finalizado: '#6b7280', Cancelado: '#ef4444'
}
const statusLabel: Record<string, string> = {
  Aberto: 'Aberto', EmAndamento: 'Em Andamento', Finalizado: 'Finalizado', Cancelado: 'Cancelado'
}

export default function TorneioLista() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({
    nome: '', status: '' as StatusTorneio | '', tipo: '' as TipoTorneio | '', publico: ''
  })

  const { data, isLoading } = useQuery({
    queryKey: ['torneios', filters],
    queryFn: () => torneioApi.listar({
      nome: filters.nome || undefined,
      status: filters.status || undefined,
      tipo: filters.tipo || undefined,
      publico: filters.publico || undefined,
    })
  })

  const torneios: TorneioListItem[] = data?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Trophy style={{ color: '#7c3aed' }} /> Torneios
          </h1>
          <p className="text-slate-400 mt-1">{torneios.length} torneio(s) encontrado(s)</p>
        </div>
        {user && (
          <Link to="/torneios/novo" className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-white"
            style={{ background: '#7c3aed' }}>
            <Plus size={18} /> Criar Torneio
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-xl p-5 mb-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
        <div className="flex items-center gap-2 mb-4 text-slate-400">
          <Filter size={16} /> <span className="text-sm font-medium">Filtros</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={filters.nome} onChange={e => setFilters(f => ({ ...f, nome: e.target.value }))}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg text-white placeholder-slate-500 outline-none text-sm"
              style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
              placeholder="Nome do torneio" />
          </div>
          {[
            { label: 'Status', key: 'status', options: [['', 'Todos'], ['Aberto', 'Aberto'], ['EmAndamento', 'Em Andamento'], ['Finalizado', 'Finalizado']] },
            { label: 'Tipo', key: 'tipo', options: [['', 'Todos'], ['Presencial', 'Presencial'], ['Webcam', 'Webcam'], ['EDHPlay', 'EDHPlay']] },
            { label: 'Privacidade', key: 'publico', options: [['', 'Todos'], ['true', 'Público'], ['false', 'Privado']] },
          ].map(f => (
            <select key={f.key} value={filters[f.key as keyof typeof filters]}
              onChange={e => setFilters(prev => ({ ...prev, [f.key]: e.target.value as never }))}
              className="w-full px-4 py-2.5 rounded-lg text-white outline-none text-sm"
              style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}>
              {f.options.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-20">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : torneios.length === 0 ? (
        <div className="text-center py-20 rounded-xl" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
          <Trophy size={56} className="mx-auto mb-4" style={{ color: '#4a3570' }} />
          <p className="text-xl text-white font-semibold mb-2">Nenhum torneio encontrado</p>
          <p className="text-slate-400">Tente outros filtros ou crie um novo torneio.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {torneios.map(t => (
            <div key={t.id} className="rounded-xl overflow-hidden transition-all hover:scale-[1.02]"
              style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <div className="h-36 relative" style={{ background: '#2d1f4e' }}>
                {t.imagemUrl
                  ? <img src={t.imagemUrl} alt={t.nome} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center">
                      <Trophy size={40} style={{ color: '#7c3aed' }} />
                    </div>}
                <span className="absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{ background: `${statusColor[t.status]}25`, color: statusColor[t.status] }}>
                  {statusLabel[t.status]}
                </span>
                <span className="absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full"
                  style={{ background: '#0f0a1ecc', color: '#a78bfa' }}>{t.tipo}</span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-white text-lg mb-1 truncate">{t.nome}</h3>
                <p className="text-slate-400 text-sm mb-3">por {t.organizadorNome}</p>
                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} />
                    {format(new Date(t.dataHora), "dd/MM/yyyy", { locale: ptBR })}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users size={14} /> {t.totalParticipantes} jogadores
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link to={`/torneios/${t.id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all"
                    style={{ background: '#2d1f4e', color: '#a78bfa' }}>
                    Ver detalhes <ChevronRight size={14} />
                  </Link>
                  {t.status === 'Aberto' && (
                    <Link to={`/torneios/${t.id}`}
                      className="flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-medium"
                      style={{ background: '#7c3aed', color: 'white' }}>
                      Inscrever-se
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
