import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trophy, Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, senha)
      toast.success('Login realizado!')
      navigate('/')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { erro?: string } } }
      toast.error(error.response?.data?.erro ?? 'Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Trophy size={48} className="mx-auto mb-3" style={{ color: '#7c3aed' }} />
          <h1 className="text-3xl font-bold text-white">Bem-vindo de volta</h1>
          <p className="text-slate-400 mt-2">Entre na sua conta CommanderHub</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none transition-all focus:ring-2"
                style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                placeholder="seu@email.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
              <div className="relative">
                <input type={showSenha ? 'text' : 'password'} value={senha} onChange={e => setSenha(e.target.value)} required
                  className="w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none pr-12"
                  style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShowSenha(!showSenha)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                  {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="text-right">
              <Link to="/esqueci-senha" className="text-sm" style={{ color: '#7c3aed' }}>
                Esqueci minha senha
              </Link>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
              style={{ background: '#7c3aed' }}>
              {loading ? <Loader2 size={20} className="animate-spin" /> : 'Entrar'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Não tem conta?{' '}
            <Link to="/cadastro" style={{ color: '#7c3aed' }} className="font-medium">
              Criar conta gratuita
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
