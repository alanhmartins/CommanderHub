import { Link, useNavigate } from 'react-router-dom'
import { Trophy, Swords, BarChart2, LogOut, LogIn, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <nav style={{ background: '#0f0a1e', borderBottom: '1px solid #2d1f4e' }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-purple-400 hover:text-purple-300 transition-colors">
          <Trophy size={24} />
          CommanderHub
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/torneios" className="flex items-center gap-1.5 text-slate-300 hover:text-purple-400 transition-colors text-sm">
            <Swords size={16} /> Torneios
          </Link>
          <Link to="/estatisticas" className="flex items-center gap-1.5 text-slate-300 hover:text-purple-400 transition-colors text-sm">
            <BarChart2 size={16} /> Estatísticas
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/torneios/novo" className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{ background: '#7c3aed', color: 'white' }}>
                + Criar Torneio
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: '#7c3aed' }}>
                  {user.nome.charAt(0).toUpperCase()}
                </div>
                <span className="text-slate-300 text-sm">{user.nome}</span>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-1 text-slate-400 hover:text-red-400 transition-colors text-sm">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: '#7c3aed', color: 'white' }}>
              <LogIn size={16} /> Entrar
            </Link>
          )}
        </div>

        <button className="md:hidden text-slate-300" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3" style={{ borderTop: '1px solid #2d1f4e' }}>
          <Link to="/torneios" className="text-slate-300 py-2" onClick={() => setOpen(false)}>Torneios</Link>
          <Link to="/estatisticas" className="text-slate-300 py-2" onClick={() => setOpen(false)}>Estatísticas</Link>
          {user ? (
            <>
              <Link to="/torneios/novo" className="text-purple-400 py-2" onClick={() => setOpen(false)}>+ Criar Torneio</Link>
              <button onClick={handleLogout} className="text-red-400 text-left py-2">Sair</button>
            </>
          ) : (
            <Link to="/login" className="text-purple-400 py-2" onClick={() => setOpen(false)}>Entrar</Link>
          )}
        </div>
      )}
    </nav>
  )
}
