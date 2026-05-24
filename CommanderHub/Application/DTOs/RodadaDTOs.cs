using CommanderHub.Domain.Entities;

namespace CommanderHub.Application.DTOs;

public record RodadaDto(
    Guid Id,
    int Numero,
    TipoRodada Tipo,
    StatusRodada Status,
    DateTime? IniciadaEm,
    DateTime? EncerradaEm,
    List<MesaDto> Mesas
);

public record MesaDto(
    Guid Id,
    int Numero,
    bool EBye,
    StatusMesa Status,
    List<ResultadoMesaDto> Resultados
);

public record ResultadoMesaDto(
    Guid Id,
    Guid ParticipanteId,
    string NomeJogador,
    string? FotoPerfil,
    string? ComandantePrincipal,
    ResultadoJogador? Resultado,
    int Pontos,
    bool EliminadoAntes,
    bool Sobrevivente
);

public record RegistrarResultadoDto(
    Guid MesaId,
    List<ResultadoJogadorDto> Resultados
);

public record ResultadoJogadorDto(
    Guid ParticipanteId,
    ResultadoJogador Resultado,
    bool EliminadoAntes,
    bool Sobrevivente
);
