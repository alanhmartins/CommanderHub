namespace CommanderHub.Domain.Entities;

public enum StatusSolicitacao { Pendente, Aprovada, Rejeitada }

public class SolicitacaoInscricao
{
    public Guid Id { get; set; }
    public Guid TorneioId { get; set; }
    public Guid UsuarioId { get; set; }
    public StatusSolicitacao Status { get; set; } = StatusSolicitacao.Pendente;
    public string? Mensagem { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime? ProcessadoEm { get; set; }

    public virtual Torneio? Torneio { get; set; }
    public virtual Usuario? Usuario { get; set; }
}
