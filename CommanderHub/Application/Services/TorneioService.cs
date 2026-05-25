using CommanderHub.Application.DTOs;
using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Application.Services;

public class TorneioService
{
    private readonly IUnitOfWork _uow;

    public TorneioService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<IEnumerable<TorneioListItemDto>> ListarTorneiosAsync(
        string? nome = null, string? organizador = null, StatusTorneio? status = null,
        TipoTorneio? tipo = null, bool? publico = null, DateTime? data = null)
    {
        var query = _uow.Torneios.Query()
            .Include(t => t.Organizador)
            .Include(t => t.Participantes)
            .Where(t => t.Status != StatusTorneio.Cancelado);

        if (!string.IsNullOrEmpty(nome))
            query = query.Where(t => t.Nome.ToLower().Contains(nome.ToLower()));
        if (!string.IsNullOrEmpty(organizador))
            query = query.Where(t => t.Organizador!.Nome.ToLower().Contains(organizador.ToLower()));
        if (status.HasValue)
            query = query.Where(t => t.Status == status);
        if (tipo.HasValue)
            query = query.Where(t => t.Tipo == tipo);
        if (publico.HasValue)
            query = query.Where(t => t.Publico == publico);
        if (data.HasValue)
            query = query.Where(t => t.DataHora.Date == data.Value.Date);

        var torneios = await query.OrderByDescending(t => t.DataHora).ToListAsync();

        return torneios.Select(t => new TorneioListItemDto(
            t.Id, t.Nome, t.Descricao, t.DataHora, t.ImagemUrl,
            t.Organizador?.Nome ?? "", t.Tipo, t.Publico, t.Status,
            t.Participantes.Count(p => p.Status == StatusParticipante.Aprovado),
            t.NumeroRodadas
        ));
    }

    public async Task<TorneioDetalheDto?> ObterTorneioAsync(Guid id)
    {
        var t = await _uow.Torneios.Query()
            .Include(t => t.Organizador)
            .Include(t => t.Participantes).ThenInclude(p => p.Usuario)
            .Include(t => t.Participantes).ThenInclude(p => p.Deck)
            .Include(t => t.Rodadas).ThenInclude(r => r.Mesas).ThenInclude(m => m.Resultados).ThenInclude(rm => rm.Participante).ThenInclude(p => p!.Usuario)
            .Include(t => t.Classificacoes).ThenInclude(c => c.Participante).ThenInclude(p => p!.Usuario)
            .Include(t => t.Classificacoes).ThenInclude(c => c.Participante).ThenInclude(p => p!.Deck)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (t == null) return null;

        return MapToDetalhe(t);
    }

    public async Task<Torneio> CriarTorneioAsync(CriarTorneioDto dto, Guid organizadorId)
    {
        var torneio = new Torneio
        {
            Id = Guid.NewGuid(),
            Nome = dto.Nome,
            Descricao = dto.Descricao,
            DataHora = DateTime.SpecifyKind(dto.DataHora, DateTimeKind.Utc),
            ImagemUrl = dto.ImagemUrl,
            LinkRegras = dto.LinkRegras,
            OrganizadorId = organizadorId,
            Tipo = dto.Tipo,
            Publico = dto.Publico,
            SistemaPontuacao = dto.SistemaPontuacao,
            SistemaPareamento = dto.SistemaPareamento,
            FaseFinal = dto.FaseFinal,
            NumeroRodadas = dto.NumeroRodadas,
            PontuacaoBye = dto.PontuacaoBye,
            TresBye = dto.TresBye,
            TorneioTeste = dto.TorneioTeste
        };

        await _uow.Torneios.AddAsync(torneio);
        await _uow.SaveChangesAsync();
        return torneio;
    }

    public async Task<bool> AtualizarTorneioAsync(Guid id, AtualizarTorneioDto dto, Guid usuarioId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null || torneio.OrganizadorId != usuarioId) return false;

        if (dto.Nome != null) torneio.Nome = dto.Nome;
        if (dto.Descricao != null) torneio.Descricao = dto.Descricao;
        if (dto.DataHora.HasValue) torneio.DataHora = dto.DataHora.Value;
        if (dto.ImagemUrl != null) torneio.ImagemUrl = dto.ImagemUrl;
        if (dto.LinkRegras != null) torneio.LinkRegras = dto.LinkRegras;
        if (dto.Tipo.HasValue) torneio.Tipo = dto.Tipo.Value;
        if (dto.Publico.HasValue) torneio.Publico = dto.Publico.Value;
        torneio.AtualizadoEm = DateTime.UtcNow;

        _uow.Torneios.Update(torneio);
        await _uow.SaveChangesAsync();
        return true;
    }

    private static TorneioDetalheDto MapToDetalhe(Torneio t) => new(
        t.Id, t.Nome, t.Descricao, t.DataHora, t.ImagemUrl, t.LinkRegras,
        t.OrganizadorId, t.Organizador?.Nome ?? "",
        t.Tipo, t.Publico, t.Status, t.SistemaPontuacao, t.SistemaPareamento,
        t.FaseFinal, t.NumeroRodadas, t.RodadaAtual, t.PontuacaoBye, t.TresBye,
        t.TorneioTeste, t.FaseClassificatoriaEncerrada,
        t.Participantes.Count(p => p.Status == StatusParticipante.Aprovado),
        t.Participantes.Select(p => new ParticipanteDto(
            p.Id, p.UsuarioId, p.Usuario?.Nome ?? "", p.Usuario?.FotoPerfil,
            p.LinkDecklist, p.ComandantePrincipal, p.ComandanteParceiroNome,
            p.Status, p.NumeroByes, p.InscritoEm,
            p.Usuario?.Email?.EndsWith("@ficticio.sim") ?? false
        )).ToList(),
        t.Rodadas.OrderBy(r => r.Numero).Select(r => new RodadaDto(
            r.Id, r.Numero, r.Tipo, r.Status, r.IniciadaEm, r.EncerradaEm,
            r.Mesas.OrderBy(m => m.Numero).Select(m => new MesaDto(
                m.Id, m.Numero, m.EBye, m.Status,
                m.Resultados.Select(rm => new ResultadoMesaDto(
                    rm.Id, rm.ParticipanteId,
                    rm.Participante?.Usuario?.Nome ?? "",
                    rm.Participante?.Usuario?.FotoPerfil,
                    rm.Participante?.ComandantePrincipal,
                    rm.Resultado, rm.Pontos, rm.EliminadoAntes, rm.Sobrevivente
                )).ToList()
            )).ToList()
        )).ToList(),
        t.Classificacoes.OrderBy(c => c.Posicao).Select(c => new ClassificacaoDto(
            c.Posicao, c.ParticipanteId, c.Participante?.UsuarioId ?? Guid.Empty,
            c.Participante?.Usuario?.Nome ?? "",
            c.Participante?.Usuario?.FotoPerfil,
            c.Participante?.ComandantePrincipal,
            c.Pontos, c.Vitorias, c.Derrotas, c.Empates, c.Byes,
            c.PartidasJogadas, c.WinRate, c.Aproveitamento,
            c.ForcaOponentes, c.MaiorSequenciaVitorias
        )).ToList()
    );
}
