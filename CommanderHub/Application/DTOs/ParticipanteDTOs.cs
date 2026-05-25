using CommanderHub.Domain.Entities;

namespace CommanderHub.Application.DTOs;

public record ParticipanteDto(
    Guid Id,
    Guid UsuarioId,
    string NomeUsuario,
    string? FotoPerfil,
    string? LinkDecklist,
    string? ComandantePrincipal,
    string? ComandanteParceiro,
    StatusParticipante Status,
    int NumeroByes,
    DateTime InscritoEm,
    bool Ficticio = false
);

public record InscricaoDto(
    string? LinkDecklist,
    string? ComandantePrincipal,
    string? ComandanteParceiro
);

public record AtualizarDeckDto(
    string? LinkDecklist,
    string? ComandantePrincipal,
    string? ComandanteParceiro
);
