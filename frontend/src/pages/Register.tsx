import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trophy, Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { registrar } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '' })
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.senha !== form.confirmarSenha) { toast.error('As senhas não coincidem'); return }
    setLoading(true)
    try {
      await registrar(form.nome, form.email, form.senha, form.confirmarSenha)
      toast.success('Conta criada com sucesso!')
      navigate('/')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { erros?: string[] } } }
      const erros = error.response?.data?.erros
      toast.error(erros?.[0] ?? 'Erro ao criar conta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Trophy size={48} className="mx-auto mb-3" style={{ color: '#7c3aed' }} />
          <h1 className="text-3xl font-bold text-white">Crie sua conta</h1>
          <p className="text-slate-400 mt-2">Junte-se à comunidade CommanderHub</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { label: 'Nome completo', key: 'nome', type: 'text', placeholder: 'Seu nome' },
              { label: 'E-mail', key: 'email', type: 'email', placeholder: 'seu@email.com' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-slate-300 mb-2">{f.label}</label>
                <input type={f.type} value={form[f.key as keyof typeof form]} onChange={set(f.key)} required
                  className="w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none"
                  style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                  placeholder={f.placeholder} />
              </div>
            ))}

            {['senha', 'confirmarSenha'].map((key, i) => (
              <div key={key}>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {i === 0 ? 'Senha' : 'Confirmar senha'}
                </label>
                <div className="relative">
                  <input type={showSenha ? 'text' : 'password'} value={form[key as keyof typeof form]} onChange={set(key)} required minLength={6}
                    className="w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none pr-12"
                    style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                    placeholder="••••••••" />
                  {i === 0 && (
                    <button type="button" onClick={() => setShowSenha(!showSenha)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                      {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
              style={{ background: '#7c3aed' }}>
              {loading ? <Loader2 size={20} className="animate-spin" /> : 'Criar conta'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Já tem conta?{' '}
            <Link to="/login" style={{ color: '#7c3aed' }} className="font-medium">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
