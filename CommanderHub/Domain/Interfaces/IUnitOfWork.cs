using CommanderHub.Domain.Entities;

namespace CommanderHub.Domain.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IRepository<Torneio> Torneios { get; }
    IRepository<Participante> Participantes { get; }
    IRepository<Rodada> Rodadas { get; }
    IRepository<Mesa> Mesas { get; }
    IRepository<ResultadoMesa> ResultadosMesa { get; }
    IRepository<Classificacao> Classificacoes { get; }
    IRepository<Deck> Decks { get; }
    IRepository<Comandante> Comandantes { get; }
    IRepository<EstatisticaJogador> EstatisticasJogador { get; }
    IRepository<SolicitacaoInscricao> SolicitacoesInscricao { get; }
    IRepository<HistoricoPareamento> HistoricosPareamento { get; }
    IRepository<Notificacao> Notificacoes { get; }
    IRepository<Perfil> Perfis { get; }
    Task<int> SaveChangesAsync();
}
