namespace CommanderHub.Application.DTOs;

public record ClassificacaoDto(
    int Posicao,
    Guid ParticipanteId,
    Guid UsuarioId,
    string NomeJogador,
    string? FotoPerfil,
    string? ComandantePrincipal,
    int Pontos,
    int Vitorias,
    int Derrotas,
    int Empates,
    int Byes,
    int PartidasJogadas,
    double WinRate,
    double Aproveitamento,
    double ForcaOponentes,
    int MaiorSequenciaVitorias
);

public record EstatisticaJogadorDto(
    Guid UsuarioId,
    string NomeJogador,
    string? FotoPerfil,
    int TotalTorneios,
    int TotalVitorias,
    int TotalTitulos,
    int TotalPontos,
    double WinRate,
    double Aproveitamento
);

public record EstatisticaComandanteDto(
    Guid Id,
    string Nome,
    string? ImagemUrl,
    int TotalJogos,
    int TotalVitorias,
    double TaxaVitoria,
    double TaxaPresenca
);
