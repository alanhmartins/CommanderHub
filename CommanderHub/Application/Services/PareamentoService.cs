using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Application.Services;

public class PareamentoService
{
    private readonly IUnitOfWork _uow;

    public PareamentoService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<Rodada> GerarRodadaAsync(Guid torneioId)
    {
        var torneio = await _uow.Torneios.Query()
            .Include(t => t.Participantes)
            .Include(t => t.Classificacoes)
            .Include(t => t.Rodadas)
            .FirstOrDefaultAsync(t => t.Id == torneioId)
            ?? throw new InvalidOperationException("Torneio não encontrado");

        if (torneio.Status == StatusTorneio.Finalizado)
            throw new InvalidOperationException("Torneio já finalizado");

        var rodadaAtual = torneio.RodadaAtual + 1;
        var eFaseFinal = torneio.FaseClassificatoriaEncerrada;

        var rodada = new Rodada
        {
            Id = Guid.NewGuid(),
            TorneioId = torneioId,
            Numero = rodadaAtual,
            Tipo = eFaseFinal ? DeterminarTipoFaseFinal(torneio, rodadaAtual) : TipoRodada.Classificatoria,
            Status = StatusRodada.NaoIniciada
        };

        var participantesAtivos = torneio.Participantes
            .Where(p => p.Status == StatusParticipante.Aprovado || p.Status == StatusParticipante.Ativo)
            .ToList();

        var classificacoes = torneio.Classificacoes
            .OrderBy(c => c.Posicao)
            .ToList();

        var mesas = await GerarMesasAsync(torneio, participantesAtivos, classificacoes, rodadaAtual);
        rodada.Mesas = mesas;

        await _uow.Rodadas.AddAsync(rodada);
        torneio.RodadaAtual = rodadaAtual;
        torneio.Status = StatusTorneio.EmAndamento;
        _uow.Torneios.Update(torneio);
        await _uow.SaveChangesAsync();

        return rodada;
    }

    private async Task<List<Mesa>> GerarMesasAsync(Torneio torneio, List<Participante> participantes,
        List<Classificacao> classificacoes, int rodada)
    {
        var participantesOrdenados = OrdenarParticipantes(torneio, participantes, classificacoes);
        var historico = await ObterHistoricoAsync(torneio.Id);
        var mesas = new List<Mesa>();
        var byeParticipantes = new List<Participante>();

        // Handle BYE
        var total = participantesOrdenados.Count;
        var resto = total % 4;

        if (resto != 0)
        {
            if (total % 4 == 3 && torneio.TresBye)
            {
                byeParticipantes = participantesOrdenados.TakeLast(3).ToList();
                participantesOrdenados = participantesOrdenados.Take(total - 3).ToList();
            }
            else
            {
                var numByes = 4 - resto;
                var elegiveisbye = participantesOrdenados
                    .Where(p => p.NumeroByes == 0)
                    .TakeLast(numByes)
                    .ToList();

                if (elegiveisbye.Count < numByes)
                    elegiveisbye = participantesOrdenados.TakeLast(numByes).ToList();

                byeParticipantes = elegiveisbye;
                foreach (var p in byeParticipantes)
                    participantesOrdenados.Remove(p);
            }
        }

        // Create BYE mesas
        if (byeParticipantes.Any())
        {
            var mesaBye = new Mesa
            {
                Id = Guid.NewGuid(),
                Numero = mesas.Count + 1,
                EBye = true,
                Status = StatusMesa.Encerrada,
                Resultados = byeParticipantes.Select(p =>
                {
                    p.NumeroByes++;
                    return new ResultadoMesa
                    {
                        Id = Guid.NewGuid(),
                        ParticipanteId = p.Id,
                        Resultado = ResultadoJogador.Bye,
                        Pontos = (int)torneio.PontuacaoBye,
                        RegistradoEm = DateTime.UtcNow
                    };
                }).ToList()
            };
            mesas.Add(mesaBye);
        }

        // Create regular mesas
        var grupos = AgruparParaRodada(torneio, participantesOrdenados, classificacoes, historico, rodada);
        int mesaNum = mesas.Count + 1;

        foreach (var grupo in grupos)
        {
            var mesa = new Mesa
            {
                Id = Guid.NewGuid(),
                Numero = mesaNum++,
                EBye = false,
                Status = StatusMesa.Pendente,
                Resultados = grupo.Select(p => new ResultadoMesa
                {
                    Id = Guid.NewGuid(),
                    ParticipanteId = p.Id,
                    Pontos = 0
                }).ToList()
            };
            mesas.Add(mesa);

            // Register pairing history
            for (int i = 0; i < grupo.Count; i++)
                for (int j = i + 1; j < grupo.Count; j++)
                    await _uow.HistoricosPareamento.AddAsync(new HistoricoPareamento
                    {
                        Id = Guid.NewGuid(),
                        TorneioId = torneio.Id,
                        Participante1Id = grupo[i].Id,
                        Participante2Id = grupo[j].Id,
                        Rodada = rodada
                    });
        }

        return mesas;
    }

    private List<Participante> OrdenarParticipantes(Torneio torneio, List<Participante> participantes,
        List<Classificacao> classificacoes)
    {
        if (torneio.RodadaAtual == 0 || torneio.SistemaPareamento == SistemaPareamento.Aleatorio)
            return participantes.OrderBy(_ => Guid.NewGuid()).ToList();

        var rankMap = classificacoes.ToDictionary(c => c.ParticipanteId, c => c.Posicao);
        return participantes.OrderBy(p => rankMap.TryGetValue(p.Id, out var pos) ? pos : 999).ToList();
    }

    private List<List<Participante>> AgruparParaRodada(Torneio torneio, List<Participante> participantes,
        List<Classificacao> classificacoes, HashSet<(Guid, Guid)> historico, int rodada)
    {
        if (torneio.SistemaPareamento == SistemaPareamento.RankingUltimate &&
            rodada == torneio.NumeroRodadas && classificacoes.Any())
        {
            return AgruparRankingUltimate(participantes, classificacoes, historico);
        }

        if (torneio.SistemaPareamento == SistemaPareamento.SemiAleatorio)
            return AgruparSemiAleatorio(participantes, historico);

        // Ranking / Aleatorio
        var grupos = new List<List<Participante>>();
        for (int i = 0; i < participantes.Count; i += 4)
            grupos.Add(participantes.Skip(i).Take(4).ToList());
        return grupos;
    }

    private List<List<Participante>> AgruparRankingUltimate(List<Participante> participantes,
        List<Classificacao> classificacoes, HashSet<(Guid, Guid)> historico)
    {
        var rankMap = classificacoes.ToDictionary(c => c.ParticipanteId, c => c);
        var liderPontos = classificacoes.FirstOrDefault()?.Pontos ?? 0;
        var corte = liderPontos - 3;

        var contendores = participantes.Where(p =>
            rankMap.TryGetValue(p.Id, out var c) && c.Pontos >= corte).ToList();
        var restantes = participantes.Except(contendores).ToList();

        var grupos = new List<List<Participante>>();

        if (contendores.Count >= 4)
        {
            grupos.Add(contendores.Take(4).ToList());
            var extras = contendores.Skip(4).ToList();
            restantes.InsertRange(0, extras);
        }
        else
        {
            restantes.InsertRange(0, contendores);
        }

        for (int i = 0; i < restantes.Count; i += 4)
            grupos.Add(restantes.Skip(i).Take(4).ToList());

        return grupos;
    }

    private List<List<Participante>> AgruparSemiAleatorio(List<Participante> participantes,
        HashSet<(Guid, Guid)> historico)
    {
        var restantes = participantes.ToList();
        var grupos = new List<List<Participante>>();
        var rng = new Random();

        while (restantes.Count >= 4)
        {
            var grupo = new List<Participante> { restantes[0] };
            restantes.RemoveAt(0);

            var tentativas = 0;
            while (grupo.Count < 4 && restantes.Any())
            {
                tentativas++;
                var candidato = restantes[rng.Next(restantes.Count)];

                bool jaJogou = grupo.Any(g =>
                    historico.Contains((g.Id, candidato.Id)) ||
                    historico.Contains((candidato.Id, g.Id)));

                if (!jaJogou || tentativas > 50)
                {
                    grupo.Add(candidato);
                    restantes.Remove(candidato);
                    tentativas = 0;
                }
            }
            grupos.Add(grupo);
        }

        return grupos;
    }

    private async Task<HashSet<(Guid, Guid)>> ObterHistoricoAsync(Guid torneioId)
    {
        var historico = await _uow.HistoricosPareamento.FindAsync(h => h.TorneioId == torneioId);
        return historico.Select(h => (h.Participante1Id, h.Participante2Id)).ToHashSet();
    }

    private static TipoRodada DeterminarTipoFaseFinal(Torneio torneio, int rodada)
    {
        if (torneio.FaseFinal == FaseFinal.Top4) return TipoRodada.Final;
        if (torneio.FaseFinal == FaseFinal.Top10)
        {
            var rodadasClassificatorias = torneio.NumeroRodadas;
            if (rodada == rodadasClassificatorias + 1) return TipoRodada.SemifinalA;
            if (rodada == rodadasClassificatorias + 2) return TipoRodada.SemifinalB;
            return TipoRodada.Final;
        }
        return TipoRodada.Final;
    }
}
