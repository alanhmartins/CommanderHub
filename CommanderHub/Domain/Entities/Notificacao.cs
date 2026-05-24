namespace CommanderHub.Domain.Entities;

public class Notificacao
{
    public Guid Id { get; set; }
    public Guid UsuarioId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
    public bool Lida { get; set; } = false;
    public string? Link { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public virtual Usuario? Usuario { get; set; }
}
