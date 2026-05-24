namespace CommanderHub.Domain.Entities;

public enum TipoTorneio { Presencial, Webcam, EDHPlay }
public enum SistemaPontuacao { Tradicional, NoMercy }
public enum SistemaPareamento { Aleatorio, SemiAleatorio, Ranking, RankingUltimate }
public enum FaseFinal { Nenhuma, Top4, Top10 }
public enum StatusTorneio { Aberto, EmAndamento, Finalizado, Cancelado }
public enum PontuacaoBye { Um = 1, Dois = 2, Tres = 3 }

public class Torneio
{
    public Guid Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string? Descricao { get; set; }
    public DateTime DataHora { get; set; }
    public string? ImagemUrl { get; set; }
    public string? LinkRegras { get; set; }
    public Guid OrganizadorId { get; set; }
    public TipoTorneio Tipo { get; set; }
    public bool Publico { get; set; } = true;
    public StatusTorneio Status { get; set; } = StatusTorneio.Aberto;
    public SistemaPontuacao SistemaPontuacao { get; set; } = SistemaPontuacao.Tradicional;
    public SistemaPareamento SistemaPareamento { get; set; } = SistemaPareamento.Aleatorio;
    public FaseFinal FaseFinal { get; set; } = FaseFinal.Nenhuma;
    public int NumeroRodadas { get; set; } = 4;
    public int RodadaAtual { get; set; } = 0;
    public PontuacaoBye PontuacaoBye { get; set; } = PontuacaoBye.Tres;
    public bool TresBye { get; set; } = false;
    public bool TorneioTeste { get; set; } = false;
    public bool FaseClassificatoriaEncerrada { get; set; } = false;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime? AtualizadoEm { get; set; }

    public virtual Usuario? Organizador { get; set; }
    public virtual ICollection<Participante> Participantes { get; set; } = new List<Participante>();
    public virtual ICollection<Rodada> Rodadas { get; set; } = new List<Rodada>();
    public virtual ICollection<Classificacao> Classificacoes { get; set; } = new List<Classificacao>();
    public virtual ICollection<SolicitacaoInscricao> Solicitacoes { get; set; } = new List<SolicitacaoInscricao>();
}
