namespace CommanderHub.Domain.Entities;

public class HistoricoPareamento
{
    public Guid Id { get; set; }
    public Guid TorneioId { get; set; }
    public Guid Participante1Id { get; set; }
    public Guid Participante2Id { get; set; }
    public int Rodada { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Participante? Participante1 { get; set; }
    public virtual Participante? Participante2 { get; set; }
}
