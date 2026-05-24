using CommanderHub.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace CommanderHub.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EstatisticaController : ControllerBase
{
    private readonly EstatisticaService _estatisticaService;

    public EstatisticaController(EstatisticaService estatisticaService)
    {
        _estatisticaService = estatisticaService;
    }

    [HttpGet("jogadores")]
    public async Task<IActionResult> RankingJogadores([FromQuery] int top = 50)
    {
        var ranking = await _estatisticaService.ObterRankingJogadoresAsync(top);
        return Ok(ranking);
    }

    [HttpGet("comandantes")]
    public async Task<IActionResult> RankingComandantes([FromQuery] int top = 50)
    {
        var ranking = await _estatisticaService.ObterRankingComandantesAsync(top);
        return Ok(ranking);
    }
}
