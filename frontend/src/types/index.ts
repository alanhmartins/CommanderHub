export type TipoTorneio = 'Presencial' | 'Webcam' | 'EDHPlay'
export type SistemaPontuacao = 'Tradicional' | 'NoMercy'
export type SistemaPareamento = 'Aleatorio' | 'SemiAleatorio' | 'Ranking' | 'RankingUltimate'
export type FaseFinal = 'Nenhuma' | 'Top4' | 'Top10'
export type StatusTorneio = 'Aberto' | 'EmAndamento' | 'Finalizado' | 'Cancelado'
export type StatusParticipante = 'Ativo' | 'Inativo' | 'Pendente' | 'Aprovado' | 'Rejeitado'
export type StatusRodada = 'NaoIniciada' | 'EmAndamento' | 'Encerrada'
export type TipoRodada = 'Classificatoria' | 'SemifinalA' | 'SemifinalB' | 'Final'
export type StatusMesa = 'Pendente' | 'EmAndamento' | 'Encerrada'
export type ResultadoJogador = 'Vitoria' | 'Derrota' | 'Empate' | 'Bye'
export type PontuacaoBye = 1 | 2 | 3

export interface AuthUser {
  id: string
  nome: string
  email: string
  fotoPerfil?: string
  token: string
}

export interface TorneioListItem {
  id: string
  nome: string
  descricao?: string
  dataHora: string
  imagemUrl?: string
  organizadorNome: string
  tipo: TipoTorneio
  publico: boolean
  status: StatusTorneio
  totalParticipantes: number
  numeroRodadas: number
}

export interface Participante {
  id: string
  usuarioId: string
  nomeUsuario: string
  fotoPerfil?: string
  linkDecklist?: string
  comandantePrincipal?: string
  comandanteParceiro?: string
  status: StatusParticipante
  numeroByes: number
  inscritoEm: string
  ficticio: boolean
}

export interface ResultadoMesa {
  id: string
  participanteId: string
  nomeJogador: string
  fotoPerfil?: string
  comandantePrincipal?: string
  resultado?: ResultadoJogador
  pontos: number
  eliminadoAntes: boolean
  sobrevivente: boolean
}

export interface Mesa {
  id: string
  numero: number
  eBye: boolean
  status: StatusMesa
  resultados: ResultadoMesa[]
}

export interface Rodada {
  id: string
  numero: number
  tipo: TipoRodada
  status: StatusRodada
  iniciadaEm?: string
  encerradaEm?: string
  mesas: Mesa[]
}

export interface Classificacao {
  posicao: number
  participanteId: string
  usuarioId: string
  nomeJogador: string
  fotoPerfil?: string
  comandantePrincipal?: string
  pontos: number
  vitorias: number
  derrotas: number
  empates: number
  byes: number
  partidasJogadas: number
  winRate: number
  aproveitamento: number
  forcaOponentes: number
  maiorSequenciaVitorias: number
}

export interface TorneioDetalhe {
  id: string
  nome: string
  descricao?: string
  dataHora: string
  imagemUrl?: string
  linkRegras?: string
  organizadorId: string
  organizadorNome: string
  tipo: TipoTorneio
  publico: boolean
  status: StatusTorneio
  sistemaPontuacao: SistemaPontuacao
  sistemaPareamento: SistemaPareamento
  faseFinal: FaseFinal
  numeroRodadas: number
  rodadaAtual: number
  pontuacaoBye: PontuacaoBye
  tresBye: boolean
  torneioTeste: boolean
  faseClassificatoriaEncerrada: boolean
  totalParticipantes: number
  participantes: Participante[]
  rodadas: Rodada[]
  classificacao: Classificacao[]
}

export interface EstatisticaJogador {
  usuarioId: string
  nomeJogador: string
  fotoPerfil?: string
  totalTorneios: number
  totalVitorias: number
  totalTitulos: number
  totalPontos: number
  winRate: number
  aproveitamento: number
}

export interface EstatisticaComandante {
  id: string
  nome: string
  imagemUrl?: string
  totalJogos: number
  totalVitorias: number
  taxaVitoria: number
  taxaPresenca: number
}

export interface CriarTorneioForm {
  nome: string
  descricao?: string
  dataHora: string
  imagemUrl?: string
  linkRegras?: string
  tipo: TipoTorneio
  publico: boolean
  sistemaPontuacao: SistemaPontuacao
  sistemaPareamento: SistemaPareamento
  faseFinal: FaseFinal
  numeroRodadas: number
  pontuacaoBye: PontuacaoBye
  tresBye: boolean
  torneioTeste: boolean
}
