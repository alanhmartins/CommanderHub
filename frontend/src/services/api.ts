import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

export const authApi = {
  login: (email: string, senha: string) => api.post('/auth/login', { email, senha }),
  registrar: (data: { nome: string, email: string, senha: string, confirmarSenha: string }) =>
    api.post('/auth/registrar', data),
  esqueciSenha: (email: string) => api.post('/auth/esqueci-senha', { email }),
  redefinirSenha: (data: { email: string, token: string, novaSenha: string }) =>
    api.post('/auth/redefinir-senha', data),
  me: () => api.get('/auth/me'),
}

export const torneioApi = {
  listar: (params?: Record<string, string | undefined>) => api.get('/torneio', { params }),
  obter: (id: string) => api.get(`/torneio/${id}`),
  criar: (data: unknown) => api.post('/torneio', data),
  atualizar: (id: string, data: unknown) => api.put(`/torneio/${id}`, data),
  inscrever: (id: string, data: unknown) => api.post(`/torneio/${id}/inscrever`, data),
  encerrar: (id: string) => api.post(`/torneio/${id}/encerrar`),
  gerarRodada: (id: string) => api.post(`/torneio/${id}/rodadas/gerar`),
  encerrarRodada: (id: string, rodadaId: string) => api.post(`/torneio/${id}/rodadas/${rodadaId}/encerrar`),
  registrarResultado: (id: string, rodadaId: string, mesaId: string, data: unknown) =>
    api.post(`/torneio/${id}/rodadas/${rodadaId}/mesas/${mesaId}/resultado`, data),
  classificacao: (id: string) => api.get(`/torneio/${id}/classificacao`),
  solicitacoes: (id: string) => api.get(`/torneio/${id}/solicitacoes`),
  aprovarInscricao: (id: string, solicitacaoId: string) =>
    api.post(`/torneio/${id}/solicitacoes/${solicitacaoId}/aprovar`),
  rejeitarInscricao: (id: string, solicitacaoId: string) =>
    api.post(`/torneio/${id}/solicitacoes/${solicitacaoId}/rejeitar`),
  desativarParticipante: (id: string, participanteId: string) =>
    api.post(`/torneio/${id}/participantes/${participanteId}/desativar`),
  reativarParticipante: (id: string, participanteId: string) =>
    api.post(`/torneio/${id}/participantes/${participanteId}/reativar`),
  atualizarDeck: (id: string, participanteId: string, data: unknown) =>
    api.put(`/torneio/${id}/participantes/${participanteId}/deck`, data),
  adicionarFicticios: (id: string, quantidade: number) =>
    api.post(`/torneio/${id}/ficticios`, { quantidade }),
  removerFicticios: (id: string) =>
    api.delete(`/torneio/${id}/ficticios`),
  simularRodada: (id: string, rodadaId: string) =>
    api.post(`/torneio/${id}/rodadas/${rodadaId}/simular`),
}

export const estatisticaApi = {
  jogadores: (top?: number) => api.get('/estatistica/jogadores', { params: { top } }),
  comandantes: (top?: number) => api.get('/estatistica/comandantes', { params: { top } }),
}
