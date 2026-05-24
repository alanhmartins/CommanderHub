namespace CommanderHub.Domain.Entities;

public enum StatusRodada { NaoIniciada, EmAndamento, Encerrada }
public enum TipoRodada { Classificatoria, SemifinalA, SemifinalB, Final }

public class Rodada
{
    public Guid Id { get; set; }
    public Guid TorneioId { get; set; }
    public int Numero { get; set; }
    public TipoRodada Tipo { get; set; } = TipoRodada.Classificatoria;
    public StatusRodada Status { get; set; } = StatusRodada.NaoIniciada;
    public DateTime? IniciadaEm { get; set; }
    public DateTime? EncerradaEm { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Torneio? Torneio { get; set; }
    public virtual ICollection<Mesa> Mesas { get; set; } = new List<Mesa>();
}
