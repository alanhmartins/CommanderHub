using CommanderHub.Application.DTOs;
using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Application.Services;

public class EstatisticaService
{
    private readonly IUnitOfWork _uow;

    public EstatisticaService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<List<EstatisticaJogadorDto>> ObterRankingJogadoresAsync(int top = 50)
    {
        var stats = await _uow.EstatisticasJogador.Query()
            .Include(e => e.Usuario)
            .OrderByDescending(e => e.TotalPontos)
            .ThenByDescending(e => e.WinRate)
            .Take(top)
            .ToListAsync();

        return stats.Select(e => new EstatisticaJogadorDto(
            e.UsuarioId, e.Usuario?.Nome ?? "", e.Usuario?.FotoPerfil,
            e.TotalTorneios, e.TotalVitorias, e.TotalTitulos,
            e.TotalPontos, e.WinRate, e.Aproveitamento
        )).ToList();
    }

    public async Task<List<EstatisticaComandanteDto>> ObterRankingComandantesAsync(int top = 50)
    {
        var comandantes = await _uow.Comandantes.Query()
            .OrderByDescending(c => c.TotalJogos)
            .Take(top)
            .ToListAsync();

        return comandantes.Select(c => new EstatisticaComandanteDto(
            c.Id, c.Nome, c.ImagemUrl, c.TotalJogos, c.TotalVitorias,
            c.TaxaVitoria, c.TaxaPresenca
        )).ToList();
    }

    public async Task AtualizarEstatisticasAoEncerrarTorneioAsync(Guid torneioId)
    {
        var torneio = await _uow.Torneios.Query()
            .Include(t => t.Participantes).ThenInclude(p => p.Usuario)
            .Include(t => t.Participantes).ThenInclude(p => p.Deck)
            .Include(t => t.Classificacoes)
            .Include(t => t.Rodadas).ThenInclude(r => r.Mesas).ThenInclude(m => m.Resultados)
            .FirstOrDefaultAsync(t => t.Id == torneioId);

        if (torneio == null) return;

        var campeaoClassificacao = torneio.Classificacoes.FirstOrDefault(c => c.Posicao == 1);

        foreach (var participante in torneio.Participantes.Where(p => p.Status == StatusParticipante.Aprovado))
        {
            var resultados = torneio.Rodadas
                .SelectMany(r => r.Mesas)
                .SelectMany(m => m.Resultados)
                .Where(rm => rm.ParticipanteId == participante.Id)
                .ToList();

            var vitorias = resultados.Count(r => r.Resultado == ResultadoJogador.Vitoria);
            var derrotas = resultados.Count(r => r.Resultado == ResultadoJogador.Derrota);
            var empates = resultados.Count(r => r.Resultado == ResultadoJogador.Empate);
            var pontos = resultados.Sum(r => r.Pontos);
            var partidas = vitorias + derrotas + empates;
            var isCampeao = campeaoClassificacao?.ParticipanteId == participante.Id;

            var estatistica = await _uow.EstatisticasJogador.FirstOrDefaultAsync(e => e.UsuarioId == participante.UsuarioId);
            if (estatistica == null)
            {
                estatistica = new EstatisticaJogador { Id = Guid.NewGuid(), UsuarioId = participante.UsuarioId };
                await _uow.EstatisticasJogador.AddAsync(estatistica);
            }

            estatistica.TotalTorneios++;
            estatistica.TotalVitorias += vitorias;
            estatistica.TotalDerrotas += derrotas;
            estatistica.TotalEmpates += empates;
            estatistica.TotalPontos += pontos;
            if (isCampeao) estatistica.TotalTitulos++;

            var totalPartidas = estatistica.TotalVitorias + estatistica.TotalDerrotas + estatistica.TotalEmpates;
            estatistica.WinRate = totalPartidas > 0 ? (double)estatistica.TotalVitorias / totalPartidas : 0;
            var maxPontos = totalPartidas * 3;
            estatistica.Aproveitamento = maxPontos > 0 ? (double)estatistica.TotalPontos / maxPontos : 0;
            estatistica.AtualizadoEm = DateTime.UtcNow;

            // Update commander stats
            if (participante.ComandantePrincipal != null)
            {
                await AtualizarComandanteAsync(participante.ComandantePrincipal, vitorias > 0, torneio.Participantes.Count);
            }
        }

        await _uow.SaveChangesAsync();
    }

    private async Task AtualizarComandanteAsync(string nomeComandante, bool venceu, int totalParticipantes)
    {
        var comandante = await _uow.Comandantes.FirstOrDefaultAsync(c => c.Nome.ToLower() == nomeComandante.ToLower());
        if (comandante == null)
        {
            comandante = new Comandante { Id = Guid.NewGuid(), Nome = nomeComandante };
            await _uow.Comandantes.AddAsync(comandante);
        }

        comandante.TotalJogos++;
        if (venceu) comandante.TotalVitorias++;
        comandante.TaxaVitoria = comandante.TotalJogos > 0 ? (double)comandante.TotalVitorias / comandante.TotalJogos : 0;
        comandante.TaxaPresenca = totalParticipantes > 0 ? (double)comandante.TotalJogos / totalParticipantes : 0;
        comandante.AtualizadoEm = DateTime.UtcNow;
    }
}
