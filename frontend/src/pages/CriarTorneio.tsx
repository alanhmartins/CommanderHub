import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trophy, Loader2, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { torneioApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import type { CriarTorneioForm } from '../types'

const field = (label: string, children: React.ReactNode) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
    {children}
  </div>
)

const inp = "w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none text-sm"
const inputStyle = { background: '#0f0a1e', border: '1px solid #2d1f4e' }

const sel = (value: string, onChange: (v: string) => void, options: [string, string][]) => (
  <select value={value} onChange={e => onChange(e.target.value)}
    className={inp} style={inputStyle}>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
  </select>
)

export default function CriarTorneio() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState<CriarTorneioForm>({
    nome: '', descricao: '', dataHora: '', imagemUrl: '', linkRegras: '',
    tipo: 'Presencial', publico: true, sistemaPontuacao: 'Tradicional',
    sistemaPareamento: 'Aleatorio', faseFinal: 'Nenhuma', numeroRodadas: 4,
    pontuacaoBye: 3, tresBye: false, torneioTeste: false
  })

  const set = (k: keyof CriarTorneioForm) => (v: unknown) =>
    setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  if (!user) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nome.trim()) { toast.error('Nome é obrigatório'); return }
    if (!form.dataHora) { toast.error('Data e hora são obrigatórias'); return }
    setLoading(true)
    try {
      const { data } = await torneioApi.criar({
        ...form, pontuacaoBye: Number(form.pontuacaoBye), numeroRodadas: Number(form.numeroRodadas)
      })
      toast.success('Torneio criado com sucesso!')
      navigate(`/torneios/${data.id}`)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { erro?: string } } }
      toast.error(error.response?.data?.erro ?? 'Erro ao criar torneio')
    } finally {
      setLoading(false)
    }
  }

  const section = (title: string, children: React.ReactNode) => (
    <div className="rounded-xl p-6" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
      <h2 className="text-lg font-bold text-white mb-5 pb-3" style={{ borderBottom: '1px solid #2d1f4e' }}>{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Trophy size={28} style={{ color: '#7c3aed' }} />
        <h1 className="text-3xl font-bold text-white">Criar Torneio</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {section('Informações Básicas', <>
          {field('Nome do Torneio *',
            <input value={form.nome} onChange={e => set('nome')(e.target.value)} required
              className={inp} style={inputStyle} placeholder="Ex: 1º Commander Open da Cidade" />)}
          {field('Descrição',
            <textarea value={form.descricao} onChange={e => set('descricao')(e.target.value)}
              className={inp} style={inputStyle} rows={3} placeholder="Descreva seu torneio..." />)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Data e Hora *',
              <input type="datetime-local" value={form.dataHora} onChange={e => set('dataHora')(e.target.value)} required
                className={inp} style={inputStyle} />)}
            {field('Tipo', sel(form.tipo, v => set('tipo')(v), [
              ['Presencial', 'Presencial'], ['Webcam', 'Webcam'], ['EDHPlay', 'EDHPlay']
            ]))}
          </div>
          {field('URL da Imagem de Divulgação',
            <input type="url" value={form.imagemUrl} onChange={e => set('imagemUrl')(e.target.value)}
              className={inp} style={inputStyle} placeholder="https://..." />)}
          {field('Link de Regras',
            <input type="url" value={form.linkRegras} onChange={e => set('linkRegras')(e.target.value)}
              className={inp} style={inputStyle} placeholder="https://..." />)}
        </>)}

        {section('Configurações do Torneio', <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Sistema de Pontuação', sel(form.sistemaPontuacao, v => set('sistemaPontuacao')(v), [
              ['Tradicional', 'Tradicional'], ['NoMercy', 'No Mercy']
            ]))}
            {field('Sistema de Pareamento', sel(form.sistemaPareamento, v => set('sistemaPareamento')(v), [
              ['Aleatorio', 'Aleatório'], ['SemiAleatorio', 'Semi-Aleatório'],
              ['Ranking', 'Ranking'], ['RankingUltimate', 'Ranking Ultimate']
            ]))}
            {field('Fase Final', sel(form.faseFinal, v => set('faseFinal')(v), [
              ['Nenhuma', 'Sem fase final'], ['Top4', 'Top 4'], ['Top10', 'Top 10']
            ]))}
            {field('Número de Rodadas',
              <input type="number" min={1} max={20} value={form.numeroRodadas}
                onChange={e => set('numeroRodadas')(parseInt(e.target.value))}
                className={inp} style={inputStyle} />)}
            {field('Pontuação do BYE', sel(String(form.pontuacaoBye), v => set('pontuacaoBye')(Number(v)), [
              ['3', '3 pontos'], ['2', '2 pontos'], ['1', '1 ponto']
            ]))}
          </div>
        </>)}

        {section('Privacidade e Opções', <>
          <div className="space-y-3">
            {[
              { key: 'publico', label: 'Torneio Público', desc: 'Qualquer jogador pode se inscrever automaticamente' },
              { key: 'tresBye', label: 'Mesa de 3 (quando sobrar 3 jogadores)', desc: 'Quando houver exatamente 3 jogadores sobrando, criar mesa de 3' },
              { key: 'torneioTeste', label: 'Torneio de Teste', desc: 'Criar jogadores fictícios para simular o torneio' },
            ].map(o => (
              <label key={o.key} className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-white/5">
                <input type="checkbox" checked={Boolean(form[o.key as keyof CriarTorneioForm])}
                  onChange={e => set(o.key as keyof CriarTorneioForm)(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-purple-600" />
                <div>
                  <p className="text-white text-sm font-medium">{o.label}</p>
                  <p className="text-slate-400 text-xs">{o.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </>)}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/torneios')}
            className="px-6 py-3 rounded-lg text-slate-300 hover:text-white transition-colors"
            style={{ border: '1px solid #2d1f4e' }}>
            Cancelar
          </button>
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 px-8 py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90"
            style={{ background: '#7c3aed' }}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Criar Torneio
          </button>
        </div>
      </form>
    </div>
  )
}
