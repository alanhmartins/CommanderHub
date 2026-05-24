namespace CommanderHub.Domain.Entities;

public class Deck
{
    public Guid Id { get; set; }
    public Guid ParticipanteId { get; set; }
    public string? Link { get; set; }
    public string ComandantePrincipal { get; set; } = string.Empty;
    public string? ComandanteParceiro { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Participante? Participante { get; set; }
}
