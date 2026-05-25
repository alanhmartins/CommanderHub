using CommanderHub.Application.DTOs;
using CommanderHub.Application.Services;
using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using CommanderHub.Hubs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TorneioController : ControllerBase
{
    private readonly TorneioService _torneioService;
    private readonly PareamentoService _pareamentoService;
    private readonly ClassificacaoService _classificacaoService;
    private readonly EstatisticaService _estatisticaService;
    private readonly IUnitOfWork _uow;
    private readonly IHubContext<TorneioHub> _hub;
    private readonly UserManager<Usuario> _userManager;

    private static readonly string[] _nomesFicticios = {
        "Atraxa", "Korvold", "Muldrotha", "Kenrith", "Edgar Markov",
        "Ur-Dragon", "Kaalia", "Slicer", "Thrasios", "Tymna",
        "Rafiq", "Narset", "Oloro", "Derevi", "Zur",
        "Gishath", "Prossh", "Teferi", "Golos", "Niv-Mizzet"
    };

    public TorneioController(TorneioService torneioService, PareamentoService pareamentoService,
        ClassificacaoService classificacaoService, EstatisticaService estatisticaService,
        IUnitOfWork uow, IHubContext<TorneioHub> hub, UserManager<Usuario> userManager)
    {
        _torneioService = torneioService;
        _pareamentoService = pareamentoService;
        _classificacaoService = classificacaoService;
        _estatisticaService = estatisticaService;
        _uow = uow;
        _hub = hub;
        _userManager = userManager;
    }

    private Guid UserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] string? nome, [FromQuery] string? organizador,
        [FromQuery] StatusTorneio? status, [FromQuery] TipoTorneio? tipo,
        [FromQuery] bool? publico, [FromQuery] DateTime? data)
    {
        var torneios = await _torneioService.ListarTorneiosAsync(nome, organizador, status, tipo, publico, data);
        return Ok(torneios);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Obter(Guid id)
    {
        var torneio = await _torneioService.ObterTorneioAsync(id);
        if (torneio == null) return NotFound();
        return Ok(torneio);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Criar([FromBody] CriarTorneioDto dto)
    {
        var torneio = await _torneioService.CriarTorneioAsync(dto, UserId);
        return CreatedAtAction(nameof(Obter), new { id = torneio.Id }, new { id = torneio.Id, nome = torneio.Nome });
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> Atualizar(Guid id, [FromBody] AtualizarTorneioDto dto)
    {
        var ok = await _torneioService.AtualizarTorneioAsync(id, dto, UserId);
        return ok ? Ok(new { mensagem = "Torneio atualizado" }) : Forbid();
    }

    [HttpPost("{id}/inscrever")]
    [Authorize]
    public async Task<IActionResult> Inscrever(Guid id, [FromBody] InscricaoDto dto)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.Status != StatusTorneio.Aberto) return BadRequest(new { erro = "Torneio não está aberto" });

        var existente = await _uow.Participantes.FirstOrDefaultAsync(p => p.TorneioId == id && p.UsuarioId == UserId);
        if (existente != null) return BadRequest(new { erro = "Você já está inscrito neste torneio" });

        if (torneio.Publico)
        {
            var participante = new Participante
            {
                Id = Guid.NewGuid(), TorneioId = id, UsuarioId = UserId,
                LinkDecklist = dto.LinkDecklist, ComandantePrincipal = dto.ComandantePrincipal,
                ComandanteParceiroNome = dto.ComandanteParceiro, Status = StatusParticipante.Aprovado
            };
            await _uow.Participantes.AddAsync(participante);
        }
        else
        {
            var solicitacao = new SolicitacaoInscricao { Id = Guid.NewGuid(), TorneioId = id, UsuarioId = UserId };
            await _uow.SolicitacoesInscricao.AddAsync(solicitacao);
        }

        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = torneio.Publico ? "Inscrito com sucesso!" : "Solicitação enviada ao organizador" });
    }

    [HttpPost("{id}/rodadas/gerar")]
    [Authorize]
    public async Task<IActionResult> GerarRodada(Guid id)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var rodada = await _pareamentoService.GerarRodadaAsync(id);

        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "NovaRodada", new { rodadaNumero = rodada.Numero });
        return Ok(new { mensagem = $"Rodada {rodada.Numero} gerada", rodadaId = rodada.Id });
    }

    [HttpPost("{id}/rodadas/{rodadaId}/encerrar")]
    [Authorize]
    public async Task<IActionResult> EncerrarRodada(Guid id, Guid rodadaId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var rodada = await _uow.Rodadas.Query()
            .Include(r => r.Mesas).ThenInclude(m => m.Resultados)
            .FirstOrDefaultAsync(r => r.Id == rodadaId && r.TorneioId == id);
        if (rodada == null) return NotFound();

        var mesasPendentes = rodada.Mesas.Where(m => !m.EBye && m.Status != StatusMesa.Encerrada).ToList();
        if (mesasPendentes.Any())
            return BadRequest(new { erro = $"{mesasPendentes.Count} mesa(s) ainda não foram encerradas" });

        rodada.Status = StatusRodada.Encerrada;
        rodada.EncerradaEm = DateTime.UtcNow;
        _uow.Rodadas.Update(rodada);
        await _uow.SaveChangesAsync();

        await _classificacaoService.RecalcularClassificacaoAsync(id);
        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "RodadaEncerrada", new { rodadaNumero = rodada.Numero });
        return Ok(new { mensagem = "Rodada encerrada e classificação atualizada" });
    }

    [HttpPost("{id}/rodadas/{rodadaId}/mesas/{mesaId}/resultado")]
    [Authorize]
    public async Task<IActionResult> RegistrarResultado(Guid id, Guid rodadaId, Guid mesaId, [FromBody] RegistrarResultadoDto dto)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var resultados = dto.Resultados.Select(r =>
            (r.ParticipanteId, r.Resultado, r.EliminadoAntes, r.Sobrevivente)).ToList();

        await _classificacaoService.RegistrarResultadoMesaAsync(id, mesaId, resultados);
        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "ResultadoRegistrado", new { mesaId });
        return Ok(new { mensagem = "Resultado registrado" });
    }

    [HttpGet("{id}/solicitacoes")]
    [Authorize]
    public async Task<IActionResult> ListarSolicitacoes(Guid id)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var solicitacoes = await _uow.SolicitacoesInscricao.Query()
            .Include(s => s.Usuario)
            .Where(s => s.TorneioId == id && s.Status == StatusSolicitacao.Pendente)
            .ToListAsync();

        return Ok(solicitacoes.Select(s => new
        {
            s.Id, s.UsuarioId, NomeUsuario = s.Usuario?.Nome, Email = s.Usuario?.Email,
            s.Status, s.CriadoEm
        }));
    }

    [HttpPost("{id}/solicitacoes/{solicitacaoId}/aprovar")]
    [Authorize]
    public async Task<IActionResult> AprovarInscricao(Guid id, Guid solicitacaoId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var solicitacao = await _uow.SolicitacoesInscricao.GetByIdAsync(solicitacaoId);
        if (solicitacao == null) return NotFound();

        solicitacao.Status = StatusSolicitacao.Aprovada;
        solicitacao.ProcessadoEm = DateTime.UtcNow;
        _uow.SolicitacoesInscricao.Update(solicitacao);

        await _uow.Participantes.AddAsync(new Participante
        {
            Id = Guid.NewGuid(), TorneioId = id, UsuarioId = solicitacao.UsuarioId,
            Status = StatusParticipante.Aprovado
        });

        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = "Inscrição aprovada" });
    }

    [HttpPost("{id}/solicitacoes/{solicitacaoId}/rejeitar")]
    [Authorize]
    public async Task<IActionResult> RejeitarInscricao(Guid id, Guid solicitacaoId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var solicitacao = await _uow.SolicitacoesInscricao.GetByIdAsync(solicitacaoId);
        if (solicitacao == null) return NotFound();

        solicitacao.Status = StatusSolicitacao.Rejeitada;
        solicitacao.ProcessadoEm = DateTime.UtcNow;
        _uow.SolicitacoesInscricao.Update(solicitacao);
        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = "Inscrição rejeitada" });
    }

    [HttpPost("{id}/participantes/{participanteId}/desativar")]
    [Authorize]
    public async Task<IActionResult> DesativarParticipante(Guid id, Guid participanteId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var p = await _uow.Participantes.GetByIdAsync(participanteId);
        if (p == null || p.TorneioId != id) return NotFound();

        p.Status = StatusParticipante.Inativo;
        _uow.Participantes.Update(p);
        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = "Participante desativado" });
    }

    [HttpPost("{id}/participantes/{participanteId}/reativar")]
    [Authorize]
    public async Task<IActionResult> ReativarParticipante(Guid id, Guid participanteId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        var p = await _uow.Participantes.GetByIdAsync(participanteId);
        if (p == null || p.TorneioId != id) return NotFound();

        p.Status = StatusParticipante.Aprovado;
        _uow.Participantes.Update(p);
        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = "Participante reativado" });
    }

    [HttpPost("{id}/encerrar")]
    [Authorize]
    public async Task<IActionResult> EncerrarTorneio(Guid id)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();

        torneio.Status = StatusTorneio.Finalizado;
        torneio.AtualizadoEm = DateTime.UtcNow;
        _uow.Torneios.Update(torneio);
        await _uow.SaveChangesAsync();

        await _estatisticaService.AtualizarEstatisticasAoEncerrarTorneioAsync(id);
        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "TorneioEncerrado", new { torneioId = id });
        return Ok(new { mensagem = "Torneio encerrado!" });
    }

    [HttpPost("{id}/ficticios")]
    [Authorize]
    public async Task<IActionResult> AdicionarFicticios(Guid id, [FromBody] AdicionarFicticiosDto dto)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();
        if (!torneio.TorneioTeste) return BadRequest(new { erro = "Apenas torneios de teste podem ter jogadores fictícios" });
        if (torneio.Status != StatusTorneio.Aberto) return BadRequest(new { erro = "Jogadores fictícios só podem ser adicionados antes do torneio iniciar" });
        if (dto.Quantidade < 1 || dto.Quantidade > 20) return BadRequest(new { erro = "Quantidade deve ser entre 1 e 20" });

        var existentes = await _uow.Participantes.Query()
            .Where(p => p.TorneioId == id).CountAsync();
        if (existentes + dto.Quantidade > 40)
            return BadRequest(new { erro = $"O torneio ficaria com mais de 40 participantes (atual: {existentes})" });

        var rng = new Random();
        var criados = 0;
        for (var i = 0; i < dto.Quantidade; i++)
        {
            var nome = _nomesFicticios[(existentes + i) % _nomesFicticios.Length];
            var uniqueId = Guid.NewGuid().ToString("N")[..8];
            var email = $"bot.{uniqueId}@ficticio.sim";
            var user = new Usuario
            {
                Id = Guid.NewGuid(), Nome = nome,
                Email = email, UserName = email,
                NormalizedEmail = email.ToUpper(), NormalizedUserName = email.ToUpper(),
                EmailConfirmed = true, Ativo = false,
                SecurityStamp = Guid.NewGuid().ToString()
            };
            var result = await _userManager.CreateAsync(user, $"Ficticio@{Guid.NewGuid():N}");
            if (!result.Succeeded) continue;

            await _uow.Participantes.AddAsync(new Participante
            {
                Id = Guid.NewGuid(), TorneioId = id, UsuarioId = user.Id,
                Status = StatusParticipante.Aprovado
            });
            criados++;
        }

        await _uow.SaveChangesAsync();
        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "ParticipantesAtualizados", new { });
        return Ok(new { mensagem = $"{criados} jogador(es) fictício(s) adicionado(s)", criados });
    }

    [HttpDelete("{id}/ficticios")]
    [Authorize]
    public async Task<IActionResult> RemoverFicticios(Guid id)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();
        if (!torneio.TorneioTeste) return BadRequest(new { erro = "Apenas torneios de teste" });
        if (torneio.Status != StatusTorneio.Aberto) return BadRequest(new { erro = "Não é possível remover jogadores após o início" });

        var ficticios = await _uow.Participantes.Query()
            .Include(p => p.Usuario)
            .Where(p => p.TorneioId == id && p.Usuario!.Email!.EndsWith("@ficticio.sim"))
            .ToListAsync();

        var userIds = ficticios.Select(p => p.UsuarioId).ToList();
        foreach (var p in ficticios)
            _uow.Participantes.Remove(p);
        await _uow.SaveChangesAsync();

        foreach (var uid in userIds)
        {
            var u = await _userManager.FindByIdAsync(uid.ToString());
            if (u != null) await _userManager.DeleteAsync(u);
        }

        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "ParticipantesAtualizados", new { });
        return Ok(new { mensagem = $"{ficticios.Count} jogador(es) fictício(s) removido(s)", removidos = ficticios.Count });
    }

    [HttpPost("{id}/rodadas/{rodadaId}/simular")]
    [Authorize]
    public async Task<IActionResult> SimularRodada(Guid id, Guid rodadaId)
    {
        var torneio = await _uow.Torneios.GetByIdAsync(id);
        if (torneio == null) return NotFound();
        if (torneio.OrganizadorId != UserId) return Forbid();
        if (!torneio.TorneioTeste) return BadRequest(new { erro = "Simulação disponível apenas para torneios de teste" });

        var rodada = await _uow.Rodadas.Query()
            .Include(r => r.Mesas).ThenInclude(m => m.Resultados)
            .FirstOrDefaultAsync(r => r.Id == rodadaId && r.TorneioId == id);
        if (rodada == null) return NotFound();
        if (rodada.Status == StatusRodada.Encerrada) return BadRequest(new { erro = "Rodada já encerrada" });

        var rng = new Random();
        foreach (var mesa in rodada.Mesas.Where(m => !m.EBye && m.Status != StatusMesa.Encerrada))
        {
            var participanteIds = mesa.Resultados.Select(r => r.ParticipanteId).ToList();
            if (!participanteIds.Any()) continue;

            var vencedorIdx = rng.Next(participanteIds.Count);
            var resultados = participanteIds.Select((pid, idx) =>
            {
                var res = idx == vencedorIdx ? ResultadoJogador.Vitoria : ResultadoJogador.Derrota;
                return (pid, res, false, idx == vencedorIdx);
            }).ToList();

            await _classificacaoService.RegistrarResultadoMesaAsync(id, mesa.Id, resultados);
        }

        var rodadaAtualizada = await _uow.Rodadas.Query()
            .Include(r => r.Mesas).ThenInclude(m => m.Resultados)
            .FirstOrDefaultAsync(r => r.Id == rodadaId);

        if (rodadaAtualizada != null)
        {
            rodadaAtualizada.Status = StatusRodada.Encerrada;
            rodadaAtualizada.EncerradaEm = DateTime.UtcNow;
            _uow.Rodadas.Update(rodadaAtualizada);
            await _uow.SaveChangesAsync();
        }

        await _classificacaoService.RecalcularClassificacaoAsync(id);
        await TorneioHub.NotificarAtualizacao(_hub, id.ToString(), "RodadaEncerrada", new { rodadaNumero = rodada.Numero });
        return Ok(new { mensagem = $"Rodada {rodada.Numero} simulada e encerrada" });
    }

    [HttpGet("{id}/classificacao")]
    public async Task<IActionResult> ObterClassificacao(Guid id)
    {
        var classificacoes = await _uow.Classificacoes.Query()
            .Include(c => c.Participante).ThenInclude(p => p!.Usuario)
            .Include(c => c.Participante).ThenInclude(p => p!.Deck)
            .Where(c => c.TorneioId == id)
            .OrderBy(c => c.Posicao)
            .ToListAsync();

        return Ok(classificacoes.Select(c => new ClassificacaoDto(
            c.Posicao, c.ParticipanteId, c.Participante?.UsuarioId ?? Guid.Empty,
            c.Participante?.Usuario?.Nome ?? "", c.Participante?.Usuario?.FotoPerfil,
            c.Participante?.ComandantePrincipal,
            c.Pontos, c.Vitorias, c.Derrotas, c.Empates, c.Byes,
            c.PartidasJogadas, c.WinRate, c.Aproveitamento,
            c.ForcaOponentes, c.MaiorSequenciaVitorias
        )));
    }

    [HttpPut("{id}/participantes/{participanteId}/deck")]
    [Authorize]
    public async Task<IActionResult> AtualizarDeck(Guid id, Guid participanteId, [FromBody] AtualizarDeckDto dto)
    {
        var participante = await _uow.Participantes.Query()
            .Include(p => p.Deck)
            .FirstOrDefaultAsync(p => p.Id == participanteId && p.TorneioId == id && p.UsuarioId == UserId);

        if (participante == null) return NotFound();

        if (participante.Deck == null)
        {
            await _uow.Decks.AddAsync(new Deck
            {
                Id = Guid.NewGuid(), ParticipanteId = participanteId,
                Link = dto.LinkDecklist, ComandantePrincipal = dto.ComandantePrincipal ?? "",
                ComandanteParceiro = dto.ComandanteParceiro
            });
        }
        else
        {
            participante.Deck.Link = dto.LinkDecklist;
            participante.Deck.ComandantePrincipal = dto.ComandantePrincipal ?? "";
            participante.Deck.ComandanteParceiro = dto.ComandanteParceiro;
            _uow.Decks.Update(participante.Deck);
        }

        participante.ComandantePrincipal = dto.ComandantePrincipal;
        participante.ComandanteParceiroNome = dto.ComandanteParceiro;
        participante.LinkDecklist = dto.LinkDecklist;
        _uow.Participantes.Update(participante);
        await _uow.SaveChangesAsync();
        return Ok(new { mensagem = "Deck atualizado" });
    }
}
