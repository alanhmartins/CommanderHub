using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Application.Services;

public class ClassificacaoService
{
    private readonly IUnitOfWork _uow;

    public ClassificacaoService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task RecalcularClassificacaoAsync(Guid torneioId)
    {
        var torneio = await _uow.Torneios.Query()
            .Include(t => t.Participantes)
            .Include(t => t.Rodadas).ThenInclude(r => r.Mesas).ThenInclude(m => m.Resultados)
            .FirstOrDefaultAsync(t => t.Id == torneioId)
            ?? throw new InvalidOperationException("Torneio não encontrado");

        var participantesAtivos = torneio.Participantes
            .Where(p => p.Status == StatusParticipante.Aprovado || p.Status == StatusParticipante.Ativo)
            .ToList();

        var rodadasEncerradas = torneio.Rodadas
            .Where(r => r.Status == StatusRodada.Encerrada && r.Tipo == TipoRodada.Classificatoria)
            .ToList();

        var stats = participantesAtivos.Select(p =>
        {
            var resultados = rodadasEncerradas
                .SelectMany(r => r.Mesas)
                .SelectMany(m => m.Resultados)
                .Where(rm => rm.ParticipanteId == p.Id)
                .ToList();

            int vitorias = resultados.Count(r => r.Resultado == ResultadoJogador.Vitoria);
            int derrotas = resultados.Count(r => r.Resultado == ResultadoJogador.Derrota);
            int empates = resultados.Count(r => r.Resultado == ResultadoJogador.Empate);
            int byes = resultados.Count(r => r.Resultado == ResultadoJogador.Bye);
            int pontos = resultados.Sum(r => r.Pontos);
            int partidas = vitorias + derrotas + empates;
            double winRate = partidas > 0 ? (double)vitorias / partidas : 0;
            int maxPontos = (partidas + byes) * 3;
            double aproveitamento = maxPontos > 0 ? (double)pontos / maxPontos : 0;

            return new
            {
                Participante = p,
                Pontos = pontos,
                Vitorias = vitorias,
                Derrotas = derrotas,
                Empates = empates,
                Byes = byes,
                PartidasJogadas = partidas,
                WinRate = winRate,
                Aproveitamento = aproveitamento,
            };
        }).ToList();

        // Calculate Forca dos Oponentes
        var statsMap = stats.ToDictionary(s => s.Participante.Id);

        var classificacoes = stats.Select(s =>
        {
            var adversariosIds = rodadasEncerradas
                .SelectMany(r => r.Mesas)
                .Where(m => m.Resultados.Any(rm => rm.ParticipanteId == s.Participante.Id))
                .SelectMany(m => m.Resultados)
                .Where(rm => rm.ParticipanteId != s.Participante.Id)
                .Select(rm => rm.ParticipanteId)
                .Distinct()
                .ToList();

            double forcaOponentes = adversariosIds.Any()
                ? adversariosIds.Average(id => statsMap.TryGetValue(id, out var adv) ? adv.Pontos : 0)
                : 0;

            // Calculate winning streak
            var resultadosOrdenados = rodadasEncerradas
                .OrderBy(r => r.Numero)
                .SelectMany(r => r.Mesas)
                .SelectMany(m => m.Resultados)
                .Where(rm => rm.ParticipanteId == s.Participante.Id)
                .ToList();

            int maxStreak = 0, currentStreak = 0;
            foreach (var r in resultadosOrdenados)
            {
                if (r.Resultado == ResultadoJogador.Vitoria) { currentStreak++; maxStreak = Math.Max(maxStreak, currentStreak); }
                else currentStreak = 0;
            }

            return (s, ForcaOponentes: forcaOponentes, MaxStreak: maxStreak, CurrentStreak: currentStreak);
        }).ToList();

        // Sort
        var ordenados = classificacoes
            .OrderByDescending(c => c.s.Pontos)
            .ThenByDescending(c => c.s.Vitorias)
            .ThenBy(c => c.s.Byes)
            .ThenByDescending(c => c.s.WinRate)
            .ThenByDescending(c => c.s.Aproveitamento)
            .ThenByDescending(c => c.ForcaOponentes)
            .ThenByDescending(c => c.MaxStreak)
            .ToList();

        // Update database
        var classificacoesExistentes = await _uow.Classificacoes.FindAsync(c => c.TorneioId == torneioId);
        _uow.Classificacoes.RemoveRange(classificacoesExistentes);

        for (int i = 0; i < ordenados.Count; i++)
        {
            var item = ordenados[i];
            await _uow.Classificacoes.AddAsync(new Classificacao
            {
                Id = Guid.NewGuid(),
                TorneioId = torneioId,
                ParticipanteId = item.s.Participante.Id,
                Posicao = i + 1,
                Pontos = item.s.Pontos,
                Vitorias = item.s.Vitorias,
                Derrotas = item.s.Derrotas,
                Empates = item.s.Empates,
                Byes = item.s.Byes,
                PartidasJogadas = item.s.PartidasJogadas,
                WinRate = item.s.WinRate,
                Aproveitamento = item.s.Aproveitamento,
                ForcaOponentes = item.ForcaOponentes,
                MaiorSequenciaVitorias = item.MaxStreak,
                SequenciaAtual = item.CurrentStreak
            });
        }

        await _uow.SaveChangesAsync();
    }

    public async Task RegistrarResultadoMesaAsync(Guid torneioId, Guid mesaId,
        List<(Guid ParticipanteId, ResultadoJogador Resultado, bool EliminadoAntes, bool Sobrevivente)> resultados)
    {
        var mesa = await _uow.Mesas.Query()
            .Include(m => m.Resultados)
            .Include(m => m.Rodada).ThenInclude(r => r!.Torneio)
            .FirstOrDefaultAsync(m => m.Id == mesaId)
            ?? throw new InvalidOperationException("Mesa não encontrada");

        var torneio = mesa.Rodada?.Torneio
            ?? throw new InvalidOperationException("Torneio não encontrado");

        foreach (var item in resultados)
        {
            var resultado = mesa.Resultados.FirstOrDefault(r => r.ParticipanteId == item.ParticipanteId);
            if (resultado == null) continue;

            resultado.Resultado = item.Resultado;
            resultado.EliminadoAntes = item.EliminadoAntes;
            resultado.Sobrevivente = item.Sobrevivente;
            resultado.RegistradoEm = DateTime.UtcNow;

            resultado.Pontos = item.Resultado switch
            {
                ResultadoJogador.Vitoria => 3,
                ResultadoJogador.Empate when torneio.SistemaPontuacao == SistemaPontuacao.Tradicional => 1,
                ResultadoJogador.Empate when torneio.SistemaPontuacao == SistemaPontuacao.NoMercy =>
                    item.Sobrevivente ? 1 : 0,
                _ => 0
            };
        }

        mesa.Status = StatusMesa.Encerrada;
        _uow.Mesas.Update(mesa);
        await _uow.SaveChangesAsync();
    }
}
