using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using CommanderHub.Infrastructure.Data;

namespace CommanderHub.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;

    public IRepository<Torneio> Torneios { get; }
    public IRepository<Participante> Participantes { get; }
    public IRepository<Rodada> Rodadas { get; }
    public IRepository<Mesa> Mesas { get; }
    public IRepository<ResultadoMesa> ResultadosMesa { get; }
    public IRepository<Classificacao> Classificacoes { get; }
    public IRepository<Deck> Decks { get; }
    public IRepository<Comandante> Comandantes { get; }
    public IRepository<EstatisticaJogador> EstatisticasJogador { get; }
    public IRepository<SolicitacaoInscricao> SolicitacoesInscricao { get; }
    public IRepository<HistoricoPareamento> HistoricosPareamento { get; }
    public IRepository<Notificacao> Notificacoes { get; }
    public IRepository<Perfil> Perfis { get; }

    public UnitOfWork(AppDbContext context)
    {
        _context = context;
        Torneios = new Repository<Torneio>(context);
        Participantes = new Repository<Participante>(context);
        Rodadas = new Repository<Rodada>(context);
        Mesas = new Repository<Mesa>(context);
        ResultadosMesa = new Repository<ResultadoMesa>(context);
        Classificacoes = new Repository<Classificacao>(context);
        Decks = new Repository<Deck>(context);
        Comandantes = new Repository<Comandante>(context);
        EstatisticasJogador = new Repository<EstatisticaJogador>(context);
        SolicitacoesInscricao = new Repository<SolicitacaoInscricao>(context);
        HistoricosPareamento = new Repository<HistoricoPareamento>(context);
        Notificacoes = new Repository<Notificacao>(context);
        Perfis = new Repository<Perfil>(context);
    }

    public async Task<int> SaveChangesAsync() => await _context.SaveChangesAsync();

    public void Dispose() => _context.Dispose();
}
