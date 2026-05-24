using System.ComponentModel.DataAnnotations;

namespace CommanderHub.Application.DTOs;

public record RegisterDto(
    [Required] string Nome,
    [Required][EmailAddress] string Email,
    [Required][MinLength(6)] string Senha,
    [Required] string ConfirmarSenha
);

public record LoginDto(
    [Required][EmailAddress] string Email,
    [Required] string Senha
);

public record AuthResponseDto(
    string Token,
    string Email,
    string Nome,
    string? FotoPerfil,
    Guid Id
);

public record ForgotPasswordDto([Required][EmailAddress] string Email);

public record ResetPasswordDto(
    [Required] string Email,
    [Required] string Token,
    [Required][MinLength(6)] string NovaSenha
);

public record ChangePasswordDto(
    [Required] string SenhaAtual,
    [Required][MinLength(6)] string NovaSenha
);
