namespace CommanderHub.Domain.Entities;

public class Perfil
{
    public Guid Id { get; set; }
    public Guid UsuarioId { get; set; }
    public string? Bio { get; set; }
    public string? CidadeEstado { get; set; }
    public string? LinkDeckboxPrincipal { get; set; }
    public int TotalTorneios { get; set; }
    public int TotalVitorias { get; set; }
    public int TotalTitulos { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Usuario? Usuario { get; set; }
}
