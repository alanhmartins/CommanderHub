import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { torneioApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import type { TorneioDetalhe, ResultadoJogador } from '../types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import toast from 'react-hot-toast'
import {
  Trophy, Users, Calendar, Swords, BarChart2, Settings,
  Play, CheckCircle, XCircle, UserCheck, UserX, Loader2,
  ChevronRight, ExternalLink, Crown, Clock, AlertCircle,
  Bot, Trash2, Shuffle
} from 'lucide-react'

const statusColor: Record<string, string> = {
  Aberto: '#10b981', EmAndamento: '#f59e0b', Finalizado: '#6b7280'
}
const statusLabel: Record<string, string> = {
  Aberto: 'Aberto', EmAndamento: 'Em Andamento', Finalizado: 'Finalizado'
}
const tipoRodadaLabel: Record<string, string> = {
  Classificatoria: 'Classificatória', SemifinalA: 'Semifinal A', SemifinalB: 'Semifinal B', Final: 'Final'
}

type Tab = 'geral' | 'participantes' | 'rodadas' | 'classificacao' | 'organizador'

export default function TorneioDetalhe() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('geral')
  const [inscricaoForm, setInscricaoForm] = useState({ linkDecklist: '', comandantePrincipal: '', comandanteParceiro: '' })
  const [resultados, setResultados] = useState<Record<string, Record<string, ResultadoJogador>>>({})

  const { data, isLoading, error } = useQuery({
    queryKey: ['torneio', id],
    queryFn: () => torneioApi.obter(id!),
    refetchInterval: 15000,
  })

  const torneio: TorneioDetalhe | undefined = data?.data

  const invalidate = () => qc.invalidateQueries({ queryKey: ['torneio', id] })

  const inscreverMut = useMutation({
    mutationFn: () => torneioApi.inscrever(id!, inscricaoForm),
    onSuccess: (d) => { toast.success(d.data.mensagem); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro ao se inscrever') }
  })

  const gerarRodadaMut = useMutation({
    mutationFn: () => torneioApi.gerarRodada(id!),
    onSuccess: (d) => { toast.success(d.data.mensagem); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro ao gerar rodada') }
  })

  const encerrarRodadaMut = useMutation({
    mutationFn: (rodadaId: string) => torneioApi.encerrarRodada(id!, rodadaId),
    onSuccess: () => { toast.success('Rodada encerrada!'); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro ao encerrar rodada') }
  })

  const registrarResultadoMut = useMutation({
    mutationFn: ({ rodadaId, mesaId, res }: { rodadaId: string, mesaId: string, res: unknown }) =>
      torneioApi.registrarResultado(id!, rodadaId, mesaId, res),
    onSuccess: () => { toast.success('Resultado registrado!'); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro ao registrar resultado') }
  })

  const encerrarTorneioMut = useMutation({
    mutationFn: () => torneioApi.encerrar(id!),
    onSuccess: () => { toast.success('Torneio encerrado!'); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro') }
  })

  const desativarMut = useMutation({
    mutationFn: (participanteId: string) => torneioApi.desativarParticipante(id!, participanteId),
    onSuccess: () => { toast.success('Participante desativado'); invalidate() }
  })

  const reativarMut = useMutation({
    mutationFn: (participanteId: string) => torneioApi.reativarParticipante(id!, participanteId),
    onSuccess: () => { toast.success('Participante reativado'); invalidate() }
  })

  const [qtdFicticios, setQtdFicticios] = useState(4)

  const adicionarFictMut = useMutation({
    mutationFn: () => torneioApi.adicionarFicticios(id!, qtdFicticios),
    onSuccess: (d) => { toast.success(d.data.mensagem); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro') }
  })

  const removerFictMut = useMutation({
    mutationFn: () => torneioApi.removerFicticios(id!),
    onSuccess: (d) => { toast.success(d.data.mensagem); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro') }
  })

  const simularRodadaMut = useMutation({
    mutationFn: (rodadaId: string) => torneioApi.simularRodada(id!, rodadaId),
    onSuccess: (d) => { toast.success(d.data.mensagem); invalidate() },
    onError: (e: unknown) => { const err = e as { response?: { data?: { erro?: string } } }; toast.error(err.response?.data?.erro ?? 'Erro ao simular') }
  })

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (error || !torneio) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <AlertCircle size={48} style={{ color: '#ef4444' }} />
      <p className="text-white text-xl">Torneio não encontrado</p>
      <Link to="/torneios" style={{ color: '#7c3aed' }}>← Voltar para torneios</Link>
    </div>
  )

  const isOrganizador = user?.id === torneio.organizadorId
  const meuParticipante = torneio.participantes.find(p => p.usuarioId === user?.id)
  const jaInscrito = !!meuParticipante

  const tabs: { key: Tab, label: string, icon: React.ReactNode }[] = [
    { key: 'geral', label: 'Geral', icon: <Trophy size={16} /> },
    { key: 'participantes', label: `Participantes (${torneio.totalParticipantes})`, icon: <Users size={16} /> },
    { key: 'rodadas', label: `Rodadas (${torneio.rodadas.length})`, icon: <Swords size={16} /> },
    { key: 'classificacao', label: 'Classificação', icon: <BarChart2 size={16} /> },
    ...(isOrganizador ? [{ key: 'organizador' as Tab, label: 'Organizar', icon: <Settings size={16} /> }] : [])
  ]

  const handleRegistrarResultado = (rodadaId: string, mesaId: string, participantes: { id: string }[]) => {
    const mesaResultados = resultados[mesaId]
    if (!mesaResultados) { toast.error('Configure os resultados de todos os jogadores'); return }
    const res = { mesaId, resultados: participantes.map(p => ({
      participanteId: p.id,
      resultado: mesaResultados[p.id] ?? 'Derrota',
      eliminadoAntes: false,
      sobrevivente: (mesaResultados[p.id] ?? 'Derrota') !== 'Derrota'
    }))}
    registrarResultadoMut.mutate({ rodadaId, mesaId, res })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="rounded-2xl overflow-hidden mb-6" style={{ border: '1px solid #2d1f4e' }}>
        <div className="relative h-48" style={{ background: 'linear-gradient(135deg, #1a0a3e, #2d1f4e)' }}>
          {torneio.imagemUrl && <img src={torneio.imagemUrl} alt="" className="w-full h-full object-cover opacity-40" />}
          <div className="absolute inset-0 flex items-end p-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs px-3 py-1 rounded-full font-medium"
                  style={{ background: `${statusColor[torneio.status] ?? '#6b7280'}25`, color: statusColor[torneio.status] ?? '#6b7280' }}>
                  {statusLabel[torneio.status] ?? torneio.status}
                </span>
                <span className="text-xs px-3 py-1 rounded-full" style={{ background: '#0f0a1e80', color: '#a78bfa' }}>
                  {torneio.tipo}
                </span>
                {!torneio.publico && <span className="text-xs px-3 py-1 rounded-full" style={{ background: '#f59e0b20', color: '#f59e0b' }}>Privado</span>}
              </div>
              <h1 className="text-3xl font-bold text-white">{torneio.nome}</h1>
              <p className="text-slate-400 mt-1">Organizado por {torneio.organizadorNome}</p>
            </div>
            {torneio.status === 'Aberto' && !jaInscrito && (
              <button onClick={() => !user ? navigate('/login') : setTab('geral')}
                className="px-6 py-3 rounded-xl font-semibold text-white"
                style={{ background: '#7c3aed' }}>
                Inscrever-se
              </button>
            )}
          </div>
        </div>

        {/* Quick info bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 px-6 py-4 gap-4"
          style={{ background: '#1a1030', borderTop: '1px solid #2d1f4e' }}>
          {[
            { icon: <Calendar size={16} />, label: 'Data', value: format(new Date(torneio.dataHora), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) },
            { icon: <Users size={16} />, label: 'Participantes', value: `${torneio.totalParticipantes} inscritos` },
            { icon: <Swords size={16} />, label: 'Rodadas', value: `${torneio.rodadaAtual}/${torneio.numeroRodadas}` },
            { icon: <Crown size={16} />, label: 'Fase Final', value: torneio.faseFinal === 'Nenhuma' ? 'Sem fase final' : torneio.faseFinal },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span style={{ color: '#7c3aed' }}>{item.icon}</span>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-sm text-white font-medium">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
            style={{
              background: tab === t.key ? '#7c3aed' : '#1a1030',
              color: tab === t.key ? 'white' : '#9ca3af',
              border: `1px solid ${tab === t.key ? '#7c3aed' : '#2d1f4e'}`
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Geral */}
      {tab === 'geral' && (
        <div className="space-y-6">
          {torneio.descricao && (
            <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <h3 className="font-semibold text-white mb-3">Descrição</h3>
              <p className="text-slate-400 whitespace-pre-wrap">{torneio.descricao}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl p-6 space-y-3" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <h3 className="font-semibold text-white mb-4">Configurações</h3>
              {[
                ['Pontuação', torneio.sistemaPontuacao === 'Tradicional' ? 'Tradicional' : 'No Mercy'],
                ['Pareamento', torneio.sistemaPareamento],
                ['Pontos BYE', `${torneio.pontuacaoBye} pontos`],
                ['Mesa de 3', torneio.tresBye ? 'Sim (quando sobrar 3)' : 'Todos levam BYE'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-slate-400">{k}</span>
                  <span className="text-white font-medium">{v}</span>
                </div>
              ))}
              {torneio.linkRegras && (
                <a href={torneio.linkRegras} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm mt-4" style={{ color: '#7c3aed' }}>
                  <ExternalLink size={14} /> Ver regras completas
                </a>
              )}
            </div>

            {/* Inscrição */}
            {!isOrganizador && !jaInscrito && torneio.status === 'Aberto' && (
              <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
                <h3 className="font-semibold text-white mb-4">Inscrever-se</h3>
                {!user ? (
                  <div className="text-center py-4">
                    <p className="text-slate-400 mb-4">Faça login para se inscrever</p>
                    <Link to="/login" className="px-6 py-3 rounded-lg text-white font-medium"
                      style={{ background: '#7c3aed' }}>Fazer login</Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[
                      { key: 'linkDecklist', label: 'Link da Decklist', placeholder: 'https://moxfield.com/...' },
                      { key: 'comandantePrincipal', label: 'Comandante Principal', placeholder: 'Ex: Atraxa, Praetor\'s Voice' },
                      { key: 'comandanteParceiro', label: 'Comandante Parceiro (opcional)', placeholder: 'Ex: Thrasios, Triton Hero' },
                    ].map(f => (
                      <div key={f.key}>
                        <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                        <input value={inscricaoForm[f.key as keyof typeof inscricaoForm]}
                          onChange={e => setInscricaoForm(p => ({ ...p, [f.key]: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-lg text-white placeholder-slate-500 outline-none text-sm"
                          style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                          placeholder={f.placeholder} />
                      </div>
                    ))}
                    <button onClick={() => inscreverMut.mutate()} disabled={inscreverMut.isPending}
                      className="w-full py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2"
                      style={{ background: '#7c3aed' }}>
                      {inscreverMut.isPending ? <Loader2 size={18} className="animate-spin" /> : <ChevronRight size={18} />}
                      {torneio.publico ? 'Inscrever-se' : 'Solicitar inscrição'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {jaInscrito && (
              <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <CheckCircle size={18} style={{ color: '#10b981' }} /> Você está inscrito
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="text-slate-400">Status: <span className="text-white">{meuParticipante?.status}</span></p>
                  {meuParticipante?.comandantePrincipal && (
                    <p className="text-slate-400">Comandante: <span className="text-white">{meuParticipante.comandantePrincipal}</span></p>
                  )}
                  {meuParticipante?.linkDecklist && (
                    <a href={meuParticipante.linkDecklist} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1" style={{ color: '#7c3aed' }}>
                      <ExternalLink size={14} /> Ver decklist
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Participantes */}
      {tab === 'participantes' && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #2d1f4e' }}>
          <div className="px-5 py-4 font-semibold text-white" style={{ background: '#1a1030', borderBottom: '1px solid #2d1f4e' }}>
            Participantes Aprovados
          </div>
          {torneio.participantes.filter(p => p.status === 'Aprovado' || p.status === 'Ativo').length === 0 ? (
            <div className="text-center py-12" style={{ background: '#0f0a1e' }}>
              <Users size={40} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
              <p className="text-slate-400">Nenhum participante aprovado ainda</p>
            </div>
          ) : torneio.participantes
            .filter(p => p.status === 'Aprovado' || p.status === 'Ativo')
            .map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/5"
                style={{ background: i % 2 === 0 ? '#0f0a1e' : '#110d20', borderBottom: '1px solid #2d1f4e' }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: p.ficticio ? '#3b1f6e' : '#2d1f4e', color: '#a78bfa' }}>
                  {p.ficticio ? '🤖' : p.nomeUsuario.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-medium">{p.nomeUsuario}</p>
                    {p.ficticio && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: '#7c3aed20', color: '#a78bfa' }}>bot</span>}
                  </div>
                  {p.comandantePrincipal && <p className="text-slate-400 text-xs">{p.comandantePrincipal}{p.comandanteParceiro ? ` + ${p.comandanteParceiro}` : ''}</p>}
                </div>
                {p.linkDecklist && (
                  <a href={p.linkDecklist} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-purple-400">
                    <ExternalLink size={14} />
                  </a>
                )}
                {isOrganizador && (
                  <button onClick={() => desativarMut.mutate(p.id)} className="text-xs px-3 py-1 rounded"
                    style={{ background: '#ef444420', color: '#ef4444' }}>
                    Desativar
                  </button>
                )}
              </div>
            ))}
        </div>
      )}

      {/* Tab: Rodadas */}
      {tab === 'rodadas' && (
        <div className="space-y-6">
          {torneio.rodadas.length === 0 ? (
            <div className="text-center py-16 rounded-xl" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <Clock size={48} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
              <p className="text-slate-400">Nenhuma rodada gerada ainda</p>
            </div>
          ) : torneio.rodadas.map(rodada => (
            <div key={rodada.id} className="rounded-xl overflow-hidden" style={{ border: '1px solid #2d1f4e' }}>
              <div className="flex items-center justify-between px-5 py-4"
                style={{ background: '#1a1030', borderBottom: '1px solid #2d1f4e' }}>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white">Rodada {rodada.numero}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: '#2d1f4e', color: '#a78bfa' }}>
                    {tipoRodadaLabel[rodada.tipo] ?? rodada.tipo}
                  </span>
                  <span className="text-xs" style={{ color: rodada.status === 'Encerrada' ? '#10b981' : rodada.status === 'EmAndamento' ? '#f59e0b' : '#6b7280' }}>
                    {rodada.status === 'Encerrada' ? '✓ Encerrada' : rodada.status === 'EmAndamento' ? '⏳ Em andamento' : '⏸ Não iniciada'}
                  </span>
                </div>
                {isOrganizador && rodada.status !== 'Encerrada' && (
                  <div className="flex items-center gap-2">
                    {torneio.torneioTeste && (
                      <button onClick={() => simularRodadaMut.mutate(rodada.id)} disabled={simularRodadaMut.isPending}
                        className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg"
                        style={{ background: '#7c3aed20', color: '#a78bfa', border: '1px solid #7c3aed40' }}>
                        {simularRodadaMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <Shuffle size={14} />}
                        Simular
                      </button>
                    )}
                    <button onClick={() => encerrarRodadaMut.mutate(rodada.id)} disabled={encerrarRodadaMut.isPending}
                      className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg"
                      style={{ background: '#10b98120', color: '#10b981' }}>
                      <CheckCircle size={14} /> Encerrar rodada
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y" style={{ borderColor: '#2d1f4e' }}>
                {rodada.mesas.map(mesa => (
                  <div key={mesa.id} className="p-5" style={{ background: mesa.eBye ? '#1a1030' : '#0f0a1e' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-white">
                        {mesa.eBye ? `BYE (Mesa ${mesa.numero})` : `Mesa ${mesa.numero}`}
                      </span>
                      <span className="text-xs" style={{ color: mesa.status === 'Encerrada' ? '#10b981' : '#6b7280' }}>
                        {mesa.status === 'Encerrada' ? '✓ Encerrada' : 'Pendente'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {mesa.resultados.map(rm => (
                        <div key={rm.id} className="flex items-center justify-between px-3 py-2 rounded-lg"
                          style={{ background: '#1a1030' }}>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                              style={{ background: '#2d1f4e', color: '#a78bfa' }}>
                              {rm.nomeJogador.charAt(0)}
                            </div>
                            <div>
                              <p className="text-white text-sm">{rm.nomeJogador}</p>
                              {rm.comandantePrincipal && <p className="text-slate-500 text-xs">{rm.comandantePrincipal}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {mesa.status === 'Encerrada' || mesa.eBye ? (
                              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{
                                background: rm.resultado === 'Vitoria' ? '#10b98125' : rm.resultado === 'Empate' ? '#f59e0b25' : rm.resultado === 'Bye' ? '#7c3aed25' : '#6b728025',
                                color: rm.resultado === 'Vitoria' ? '#10b981' : rm.resultado === 'Empate' ? '#f59e0b' : rm.resultado === 'Bye' ? '#a78bfa' : '#9ca3af'
                              }}>
                                {rm.resultado === 'Vitoria' ? '🏆 Vitória' : rm.resultado === 'Empate' ? '🤝 Empate' : rm.resultado === 'Bye' ? '💤 BYE' : '❌ Derrota'}
                                {rm.resultado && rm.resultado !== 'Bye' && ` (+${rm.pontos}pts)`}
                              </span>
                            ) : isOrganizador ? (
                              <select value={resultados[mesa.id]?.[rm.participanteId] ?? ''}
                                onChange={e => setResultados(prev => ({
                                  ...prev,
                                  [mesa.id]: { ...(prev[mesa.id] ?? {}), [rm.participanteId]: e.target.value as ResultadoJogador }
                                }))}
                                className="text-xs px-2 py-1 rounded outline-none"
                                style={{ background: '#2d1f4e', color: 'white', border: '1px solid #4a3570' }}>
                                <option value="">-- Resultado</option>
                                <option value="Vitoria">🏆 Vitória</option>
                                <option value="Derrota">❌ Derrota</option>
                                <option value="Empate">🤝 Empate</option>
                              </select>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>

                    {isOrganizador && !mesa.eBye && mesa.status !== 'Encerrada' && (
                      <button onClick={() => handleRegistrarResultado(rodada.id, mesa.id, mesa.resultados.map(r => ({ id: r.participanteId })))}
                        disabled={registrarResultadoMut.isPending}
                        className="mt-3 w-full py-2 rounded-lg text-sm font-medium"
                        style={{ background: '#7c3aed20', color: '#a78bfa', border: '1px solid #7c3aed40' }}>
                        Salvar resultados desta mesa
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Classificação */}
      {tab === 'classificacao' && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #2d1f4e' }}>
          <div className="grid grid-cols-[2rem_1fr_4rem_4rem_4rem_4rem_4rem_5rem] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
            style={{ background: '#1a1030', borderBottom: '1px solid #2d1f4e' }}>
            <span>#</span><span>Jogador</span><span className="text-right">Pts</span>
            <span className="text-right">V</span><span className="text-right">D</span>
            <span className="text-right">E</span><span className="text-right">Bye</span>
            <span className="text-right">Win%</span>
          </div>
          {torneio.classificacao.length === 0 ? (
            <div className="text-center py-12" style={{ background: '#0f0a1e' }}>
              <BarChart2 size={40} className="mx-auto mb-3" style={{ color: '#4a3570' }} />
              <p className="text-slate-400">Nenhuma rodada encerrada ainda</p>
            </div>
          ) : torneio.classificacao.map((c, i) => (
            <div key={c.participanteId}
              className="grid grid-cols-[2rem_1fr_4rem_4rem_4rem_4rem_4rem_5rem] px-4 py-3 items-center hover:bg-white/5"
              style={{ background: i % 2 === 0 ? '#0f0a1e' : '#110d20', borderBottom: '1px solid #2d1f4e' }}>
              <span className="text-sm font-bold" style={{ color: i === 0 ? '#f59e0b' : i === 1 ? '#9ca3af' : i === 2 ? '#b45309' : '#6b7280' }}>
                {i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: c.usuarioId === user?.id ? '#7c3aed' : '#2d1f4e', color: 'white' }}>
                  {c.nomeJogador.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{c.nomeJogador}</p>
                  {c.comandantePrincipal && <p className="text-xs text-slate-500 truncate">{c.comandantePrincipal}</p>}
                </div>
              </div>
              <span className="text-right font-bold text-sm" style={{ color: '#7c3aed' }}>{c.pontos}</span>
              <span className="text-right text-sm text-green-400">{c.vitorias}</span>
              <span className="text-right text-sm text-red-400">{c.derrotas}</span>
              <span className="text-right text-sm text-yellow-400">{c.empates}</span>
              <span className="text-right text-sm text-slate-500">{c.byes}</span>
              <span className="text-right text-sm text-slate-300">{(c.winRate * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Organizador */}
      {tab === 'organizador' && isOrganizador && (
        <div className="space-y-6">
          {/* Actions */}
          <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
            <h3 className="font-bold text-white mb-5">Ações do Organizador</h3>
            <div className="flex flex-wrap gap-3">
              {torneio.status !== 'Finalizado' && torneio.rodadaAtual < torneio.numeroRodadas && (
                <button onClick={() => gerarRodadaMut.mutate()} disabled={gerarRodadaMut.isPending}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium"
                  style={{ background: '#7c3aed', color: 'white' }}>
                  {gerarRodadaMut.isPending ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                  {torneio.rodadaAtual === 0 ? 'Iniciar Torneio' : `Gerar Rodada ${torneio.rodadaAtual + 1}`}
                </button>
              )}
              {torneio.status === 'EmAndamento' && (
                <button onClick={() => {
                  if (confirm('Encerrar o torneio? Esta ação não pode ser desfeita.'))
                    encerrarTorneioMut.mutate()
                }} className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium"
                  style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>
                  <XCircle size={16} /> Encerrar Torneio
                </button>
              )}
            </div>
          </div>

          {/* Jogadores Fictícios — apenas torneio de teste */}
          {torneio.torneioTeste && (
            <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #7c3aed40' }}>
              <div className="flex items-center gap-2 mb-4">
                <Bot size={18} style={{ color: '#a78bfa' }} />
                <h3 className="font-bold text-white">Jogadores Fictícios</h3>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#7c3aed30', color: '#a78bfa' }}>Modo Teste</span>
              </div>

              {torneio.status === 'Aberto' ? (
                <>
                  <p className="text-slate-400 text-sm mb-4">
                    Adicione bots fictícios para simular um torneio completo. Eles aparecem como jogadores normais mas são identificados pelo ícone 🤖.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-slate-400">Quantidade:</label>
                      <input
                        type="number" min={1} max={20}
                        value={qtdFicticios}
                        onChange={e => setQtdFicticios(Math.max(1, Math.min(20, Number(e.target.value))))}
                        className="w-16 px-2 py-1.5 rounded-lg text-sm text-white text-center"
                        style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                      />
                    </div>
                    <button onClick={() => adicionarFictMut.mutate()} disabled={adicionarFictMut.isPending}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm"
                      style={{ background: '#7c3aed30', color: '#a78bfa', border: '1px solid #7c3aed60' }}>
                      {adicionarFictMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <Bot size={14} />}
                      Adicionar Fictícios
                    </button>
                    {torneio.participantes.some(p => p.ficticio) && (
                      <button
                        onClick={() => { if (confirm('Remover todos os jogadores fictícios?')) removerFictMut.mutate() }}
                        disabled={removerFictMut.isPending}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm"
                        style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>
                        {removerFictMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        Remover Todos
                      </button>
                    )}
                  </div>
                  {torneio.participantes.some(p => p.ficticio) && (
                    <div className="flex flex-wrap gap-2">
                      {torneio.participantes.filter(p => p.ficticio).map(p => (
                        <span key={p.id} className="text-xs px-2.5 py-1 rounded-full"
                          style={{ background: '#2d1f4e', color: '#c4b5fd' }}>
                          🤖 {p.nomeUsuario}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-slate-400 text-sm">
                  {torneio.participantes.filter(p => p.ficticio).length} jogador(es) fictício(s) participando neste torneio.
                  {' '}<span style={{ color: '#a78bfa' }}>Use o botão "Simular" nas rodadas para auto-completar os resultados.</span>
                </p>
              )}
            </div>
          )}

          {/* Solicitações pendentes */}
          {!torneio.publico && (
            <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <h3 className="font-bold text-white mb-4">Solicitações de Inscrição</h3>
              <PendingSolicitacoes torneioId={id!} />
            </div>
          )}

          {/* Participantes inativos */}
          {torneio.participantes.filter(p => p.status === 'Inativo').length > 0 && (
            <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
              <h3 className="font-bold text-white mb-4">Participantes Desativados</h3>
              {torneio.participantes.filter(p => p.status === 'Inativo').map(p => (
                <div key={p.id} className="flex items-center justify-between py-2">
                  <span className="text-slate-400 text-sm">{p.nomeUsuario}</span>
                  <button onClick={() => reativarMut.mutate(p.id)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded"
                    style={{ background: '#10b98120', color: '#10b981' }}>
                    <UserCheck size={12} /> Reativar
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Progress */}
          <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
            <h3 className="font-bold text-white mb-4">Progresso do Torneio</h3>
            <div className="space-y-3 text-sm">
              {[
                ['Tipo de torneio', torneio.tipo],
                ['Sistema de pontuação', torneio.sistemaPontuacao === 'Tradicional' ? 'Tradicional' : 'No Mercy'],
                ['Sistema de pareamento', torneio.sistemaPareamento],
                ['Rodadas classificatórias', `${torneio.rodadaAtual}/${torneio.numeroRodadas}`],
                ['Fase final', torneio.faseFinal],
                ['Status', statusLabel[torneio.status] ?? torneio.status],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-slate-400">{k}</span>
                  <span className="text-white">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Progresso</span><span>{torneio.rodadaAtual}/{torneio.numeroRodadas} rodadas</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: '#2d1f4e' }}>
                <div className="h-full rounded-full transition-all" style={{
                  width: `${(torneio.rodadaAtual / torneio.numeroRodadas) * 100}%`,
                  background: 'linear-gradient(90deg, #7c3aed, #a78bfa)'
                }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PendingSolicitacoes({ torneioId }: { torneioId: string }) {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['solicitacoes', torneioId],
    queryFn: () => torneioApi.solicitacoes(torneioId)
  })
  const solicitacoes = data?.data ?? []

  const aprovar = useMutation({
    mutationFn: (id: string) => torneioApi.aprovarInscricao(torneioId, id),
    onSuccess: () => { toast.success('Aprovado!'); qc.invalidateQueries({ queryKey: ['solicitacoes', torneioId] }); qc.invalidateQueries({ queryKey: ['torneio', torneioId] }) }
  })
  const rejeitar = useMutation({
    mutationFn: (id: string) => torneioApi.rejeitarInscricao(torneioId, id),
    onSuccess: () => { toast.success('Rejeitado'); qc.invalidateQueries({ queryKey: ['solicitacoes', torneioId] }) }
  })

  if (solicitacoes.length === 0)
    return <p className="text-slate-400 text-sm">Nenhuma solicitação pendente</p>

  return (
    <div className="space-y-2">
      {solicitacoes.map((s: { id: string, nomeUsuario: string, email: string, criadoEm: string }) => (
        <div key={s.id} className="flex items-center justify-between p-3 rounded-lg"
          style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}>
          <div>
            <p className="text-white text-sm">{s.nomeUsuario}</p>
            <p className="text-slate-500 text-xs">{s.email}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => aprovar.mutate(s.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded"
              style={{ background: '#10b98120', color: '#10b981' }}>
              <UserCheck size={12} /> Aprovar
            </button>
            <button onClick={() => rejeitar.mutate(s.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded"
              style={{ background: '#ef444420', color: '#ef4444' }}>
              <UserX size={12} /> Rejeitar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
