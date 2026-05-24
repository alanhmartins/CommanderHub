import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import TorneioLista from './pages/TorneioLista'
import TorneioDetalhe from './pages/TorneioDetalhe'
import CriarTorneio from './pages/CriarTorneio'
import Estatisticas from './pages/Estatisticas'
import ForgotPassword from './pages/ForgotPassword'

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: '#0f0a1e' }}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/esqueci-senha" element={<ForgotPassword />} />
        <Route path="/torneios" element={<TorneioLista />} />
        <Route path="/torneios/novo" element={<CriarTorneio />} />
        <Route path="/torneios/:id" element={<TorneioDetalhe />} />
        <Route path="/estatisticas" element={<Estatisticas />} />
      </Routes>
    </div>
  )
}
