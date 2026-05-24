namespace CommanderHub.Domain.Entities;

public class Classificacao
{
    public Guid Id { get; set; }
    public Guid TorneioId { get; set; }
    public Guid ParticipanteId { get; set; }
    public int Posicao { get; set; }
    public int Pontos { get; set; }
    public int Vitorias { get; set; }
    public int Derrotas { get; set; }
    public int Empates { get; set; }
    public int Byes { get; set; }
    public int PartidasJogadas { get; set; }
    public double WinRate { get; set; }
    public double Aproveitamento { get; set; }
    public double ForcaOponentes { get; set; }
    public int MaiorSequenciaVitorias { get; set; }
    public int SequenciaAtual { get; set; }
    public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;

    public virtual Torneio? Torneio { get; set; }
    public virtual Participante? Participante { get; set; }
}
