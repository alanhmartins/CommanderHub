using CommanderHub.Domain.Entities;

namespace CommanderHub.Application.DTOs;

public record TorneioListItemDto(
    Guid Id,
    string Nome,
    string? Descricao,
    DateTime DataHora,
    string? ImagemUrl,
    string OrganizadorNome,
    TipoTorneio Tipo,
    bool Publico,
    StatusTorneio Status,
    int TotalParticipantes,
    int NumeroRodadas
);

public record TorneioDetalheDto(
    Guid Id,
    string Nome,
    string? Descricao,
    DateTime DataHora,
    string? ImagemUrl,
    string? LinkRegras,
    Guid OrganizadorId,
    string OrganizadorNome,
    TipoTorneio Tipo,
    bool Publico,
    StatusTorneio Status,
    SistemaPontuacao SistemaPontuacao,
    SistemaPareamento SistemaPareamento,
    FaseFinal FaseFinal,
    int NumeroRodadas,
    int RodadaAtual,
    PontuacaoBye PontuacaoBye,
    bool TresBye,
    bool TorneioTeste,
    bool FaseClassificatoriaEncerrada,
    int TotalParticipantes,
    List<ParticipanteDto> Participantes,
    List<RodadaDto> Rodadas,
    List<ClassificacaoDto> Classificacao
);

public record CriarTorneioDto(
    string Nome,
    string? Descricao,
    DateTime DataHora,
    string? ImagemUrl,
    string? LinkRegras,
    TipoTorneio Tipo,
    bool Publico,
    SistemaPontuacao SistemaPontuacao,
    SistemaPareamento SistemaPareamento,
    FaseFinal FaseFinal,
    int NumeroRodadas,
    PontuacaoBye PontuacaoBye,
    bool TresBye,
    bool TorneioTeste
);

public record AdicionarFicticiosDto(int Quantidade);

public record AtualizarTorneioDto(
    string? Nome,
    string? Descricao,
    DateTime? DataHora,
    string? ImagemUrl,
    string? LinkRegras,
    TipoTorneio? Tipo,
    bool? Publico
);
