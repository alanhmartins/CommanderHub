namespace CommanderHub.Domain.Entities;

public enum ResultadoJogador { Vitoria, Derrota, Empate, Bye }

public class ResultadoMesa
{
    public Guid Id { get; set; }
    public Guid MesaId { get; set; }
    public Guid ParticipanteId { get; set; }
    public ResultadoJogador Resultado { get; set; }
    public int Pontos { get; set; }
    public bool EliminadoAntes { get; set; } = false;
    public bool Sobrevivente { get; set; } = true;
    public DateTime? RegistradoEm { get; set; }

    public virtual Mesa? Mesa { get; set; }
    public virtual Participante? Participante { get; set; }
}
