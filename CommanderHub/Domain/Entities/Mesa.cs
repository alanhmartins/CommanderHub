namespace CommanderHub.Domain.Entities;

public enum StatusMesa { Pendente, EmAndamento, Encerrada }

public class Mesa
{
    public Guid Id { get; set; }
    public Guid RodadaId { get; set; }
    public int Numero { get; set; }
    public bool EBye { get; set; } = false;
    public StatusMesa Status { get; set; } = StatusMesa.Pendente;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Rodada? Rodada { get; set; }
    public virtual ICollection<ResultadoMesa> Resultados { get; set; } = new List<ResultadoMesa>();
}
