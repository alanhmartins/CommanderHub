import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.esqueciSenha(email)
      setSent(true)
    } catch {
      toast.error('Erro ao enviar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Trophy size={48} className="mx-auto mb-3" style={{ color: '#7c3aed' }} />
          <h1 className="text-3xl font-bold text-white">Recuperar senha</h1>
          <p className="text-slate-400 mt-2">Digite seu e-mail para receber as instruções</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: '#1a1030', border: '1px solid #2d1f4e' }}>
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle size={48} className="mx-auto mb-4" style={{ color: '#10b981' }} />
              <p className="text-white font-semibold mb-2">Instruções enviadas!</p>
              <p className="text-slate-400 text-sm mb-6">Verifique sua caixa de entrada e siga as instruções.</p>
              <Link to="/login" style={{ color: '#7c3aed' }}>Voltar para o login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">E-mail</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 outline-none"
                  style={{ background: '#0f0a1e', border: '1px solid #2d1f4e' }}
                  placeholder="seu@email.com" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: '#7c3aed' }}>
                {loading ? <Loader2 size={20} className="animate-spin" /> : 'Enviar instruções'}
              </button>
              <p className="text-center">
                <Link to="/login" className="text-sm text-slate-400 hover:text-slate-200">← Voltar para o login</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
