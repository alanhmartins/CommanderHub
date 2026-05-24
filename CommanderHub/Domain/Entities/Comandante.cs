namespace CommanderHub.Domain.Entities;

public class Comandante
{
    public Guid Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string? ImagemUrl { get; set; }
    public int TotalJogos { get; set; }
    public int TotalVitorias { get; set; }
    public double TaxaVitoria { get; set; }
    public double TaxaPresenca { get; set; }
    public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;
}
