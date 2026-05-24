using CommanderHub.Application.DTOs;
using CommanderHub.Application.Services;
using CommanderHub.Domain.Entities;
using CommanderHub.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace CommanderHub.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<Usuario> _userManager;
    private readonly SignInManager<Usuario> _signInManager;
    private readonly TokenService _tokenService;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<AuthController> _logger;

    public AuthController(UserManager<Usuario> userManager, SignInManager<Usuario> signInManager,
        TokenService tokenService, IUnitOfWork uow, ILogger<AuthController> logger)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
        _uow = uow;
        _logger = logger;
    }

    [HttpPost("registrar")]
    public async Task<IActionResult> Registrar([FromBody] RegisterDto dto)
    {
        if (dto.Senha != dto.ConfirmarSenha)
            return BadRequest(new { erro = "As senhas não coincidem" });

        var usuario = new Usuario
        {
            Id = Guid.NewGuid(),
            Nome = dto.Nome,
            Email = dto.Email,
            UserName = dto.Email
        };

        var result = await _userManager.CreateAsync(usuario, dto.Senha);
        if (!result.Succeeded)
            return BadRequest(new { erros = result.Errors.Select(e => e.Description) });

        await _uow.Perfis.AddAsync(new Perfil { Id = Guid.NewGuid(), UsuarioId = usuario.Id });
        await _uow.EstatisticasJogador.AddAsync(new EstatisticaJogador { Id = Guid.NewGuid(), UsuarioId = usuario.Id });
        await _uow.SaveChangesAsync();

        _logger.LogInformation("Novo usuário registrado: {Email}", dto.Email);
        var token = _tokenService.GenerateToken(usuario);
        return Ok(new AuthResponseDto(token, usuario.Email!, usuario.Nome, usuario.FotoPerfil, usuario.Id));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var usuario = await _userManager.FindByEmailAsync(dto.Email);
        if (usuario == null)
            return Unauthorized(new { erro = "E-mail ou senha inválidos" });

        var result = await _signInManager.CheckPasswordSignInAsync(usuario, dto.Senha, lockoutOnFailure: false);
        if (!result.Succeeded)
            return Unauthorized(new { erro = "E-mail ou senha inválidos" });

        var token = _tokenService.GenerateToken(usuario);
        return Ok(new AuthResponseDto(token, usuario.Email!, usuario.Nome, usuario.FotoPerfil, usuario.Id));
    }

    [HttpPost("esqueci-senha")]
    public async Task<IActionResult> EsqueciSenha([FromBody] ForgotPasswordDto dto)
    {
        var usuario = await _userManager.FindByEmailAsync(dto.Email);
        if (usuario == null) return Ok(new { mensagem = "Se o e-mail existir, você receberá instruções." });

        var token = await _userManager.GeneratePasswordResetTokenAsync(usuario);
        _logger.LogInformation("Token de reset para {Email}: {Token}", dto.Email, token);
        return Ok(new { mensagem = "Se o e-mail existir, você receberá instruções.", token });
    }

    [HttpPost("redefinir-senha")]
    public async Task<IActionResult> RedefinirSenha([FromBody] ResetPasswordDto dto)
    {
        var usuario = await _userManager.FindByEmailAsync(dto.Email);
        if (usuario == null) return BadRequest(new { erro = "Token inválido" });

        var result = await _userManager.ResetPasswordAsync(usuario, dto.Token, dto.NovaSenha);
        if (!result.Succeeded)
            return BadRequest(new { erros = result.Errors.Select(e => e.Description) });

        return Ok(new { mensagem = "Senha redefinida com sucesso" });
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value ?? throw new UnauthorizedAccessException());
        var usuario = await _userManager.FindByIdAsync(userId.ToString());
        if (usuario == null) return NotFound();
        return Ok(new AuthResponseDto(_tokenService.GenerateToken(usuario), usuario.Email!, usuario.Nome, usuario.FotoPerfil, usuario.Id));
    }

    [HttpPut("alterar-senha")]
    [Authorize]
    public async Task<IActionResult> AlterarSenha([FromBody] ChangePasswordDto dto)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new UnauthorizedAccessException();
        var usuario = await _userManager.FindByIdAsync(userId);
        if (usuario == null) return NotFound();

        var result = await _userManager.ChangePasswordAsync(usuario, dto.SenhaAtual, dto.NovaSenha);
        if (!result.Succeeded)
            return BadRequest(new { erros = result.Errors.Select(e => e.Description) });

        return Ok(new { mensagem = "Senha alterada com sucesso" });
    }
}
