namespace CommanderHub.Domain.Entities;

public enum StatusParticipante { Ativo, Inativo, Pendente, Aprovado, Rejeitado }

public class Participante
{
    public Guid Id { get; set; }
    public Guid TorneioId { get; set; }
    public Guid UsuarioId { get; set; }
    public string? LinkDecklist { get; set; }
    public string? ComandantePrincipal { get; set; }
    public string? ComandanteParceiroNome { get; set; }
    public StatusParticipante Status { get; set; } = StatusParticipante.Pendente;
    public int NumeroByes { get; set; } = 0;
    public DateTime InscritoEm { get; set; } = DateTime.UtcNow;

    public virtual Torneio? Torneio { get; set; }
    public virtual Usuario? Usuario { get; set; }
    public virtual Deck? Deck { get; set; }
    public virtual ICollection<ResultadoMesa> ResultadosMesa { get; set; } = new List<ResultadoMesa>();
    public virtual ICollection<HistoricoPareamento> HistoricosPareamento { get; set; } = new List<HistoricoPareamento>();
}
