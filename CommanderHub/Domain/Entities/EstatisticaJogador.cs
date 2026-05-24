namespace CommanderHub.Domain.Entities;

public class EstatisticaJogador
{
    public Guid Id { get; set; }
    public Guid UsuarioId { get; set; }
    public int TotalTorneios { get; set; }
    public int TotalVitorias { get; set; }
    public int TotalDerrotas { get; set; }
    public int TotalEmpates { get; set; }
    public int TotalPontos { get; set; }
    public int TotalTitulos { get; set; }
    public double WinRate { get; set; }
    public double Aproveitamento { get; set; }
    public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;

    public virtual Usuario? Usuario { get; set; }
}
