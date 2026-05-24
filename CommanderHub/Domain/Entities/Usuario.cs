using Microsoft.AspNetCore.Identity;

namespace CommanderHub.Domain.Entities;

public class Usuario : IdentityUser<Guid>
{
    public string Nome { get; set; } = string.Empty;
    public string? FotoPerfil { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime? AtualizadoEm { get; set; }
    public bool Ativo { get; set; } = true;

    public virtual Perfil? Perfil { get; set; }
    public virtual ICollection<Torneio> TorneiosOrganizados { get; set; } = new List<Torneio>();
    public virtual ICollection<Participante> Participacoes { get; set; } = new List<Participante>();
    public virtual EstatisticaJogador? EstatisticaJogador { get; set; }
    public virtual ICollection<Notificacao> Notificacoes { get; set; } = new List<Notificacao>();
}
