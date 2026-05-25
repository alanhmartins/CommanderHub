using CommanderHub.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace CommanderHub.Infrastructure.Data;

public class AppDbContext : IdentityDbContext<Usuario, IdentityRole<Guid>, Guid>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Perfil> Perfis => Set<Perfil>();
    public DbSet<Torneio> Torneios => Set<Torneio>();
    public DbSet<Participante> Participantes => Set<Participante>();
    public DbSet<Rodada> Rodadas => Set<Rodada>();
    public DbSet<Mesa> Mesas => Set<Mesa>();
    public DbSet<ResultadoMesa> ResultadosMesa => Set<ResultadoMesa>();
    public DbSet<Classificacao> Classificacoes => Set<Classificacao>();
    public DbSet<Deck> Decks => Set<Deck>();
    public DbSet<Comandante> Comandantes => Set<Comandante>();
    public DbSet<EstatisticaJogador> EstatisticasJogador => Set<EstatisticaJogador>();
    public DbSet<SolicitacaoInscricao> SolicitacoesInscricao => Set<SolicitacaoInscricao>();
    public DbSet<HistoricoPareamento> HistoricosPareamento => Set<HistoricoPareamento>();
    public DbSet<Notificacao> Notificacoes => Set<Notificacao>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DateTime>()
            .HaveColumnType("timestamp without time zone");
        configurationBuilder.Properties<DateTime?>()
            .HaveColumnType("timestamp without time zone");
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Usuario>(e =>
        {
            e.ToTable("usuarios");
            e.HasOne(u => u.Perfil).WithOne(p => p.Usuario).HasForeignKey<Perfil>(p => p.UsuarioId);
            e.HasOne(u => u.EstatisticaJogador).WithOne(ej => ej.Usuario).HasForeignKey<EstatisticaJogador>(ej => ej.UsuarioId);
        });

        builder.Entity<Torneio>(e =>
        {
            e.ToTable("torneios");
            e.HasOne(t => t.Organizador).WithMany(u => u.TorneiosOrganizados).HasForeignKey(t => t.OrganizadorId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(t => t.Status);
            e.HasIndex(t => t.DataHora);
        });

        builder.Entity<Participante>(e =>
        {
            e.ToTable("participantes");
            e.HasOne(p => p.Torneio).WithMany(t => t.Participantes).HasForeignKey(p => p.TorneioId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(p => p.Usuario).WithMany(u => u.Participacoes).HasForeignKey(p => p.UsuarioId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(p => p.Deck).WithOne(d => d.Participante).HasForeignKey<Deck>(d => d.ParticipanteId);
            e.HasIndex(p => new { p.TorneioId, p.UsuarioId }).IsUnique();
        });

        builder.Entity<Rodada>(e =>
        {
            e.ToTable("rodadas");
            e.HasOne(r => r.Torneio).WithMany(t => t.Rodadas).HasForeignKey(r => r.TorneioId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Mesa>(e =>
        {
            e.ToTable("mesas");
            e.HasOne(m => m.Rodada).WithMany(r => r.Mesas).HasForeignKey(m => m.RodadaId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ResultadoMesa>(e =>
        {
            e.ToTable("resultados_mesa");
            e.HasOne(rm => rm.Mesa).WithMany(m => m.Resultados).HasForeignKey(rm => rm.MesaId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(rm => rm.Participante).WithMany(p => p.ResultadosMesa).HasForeignKey(rm => rm.ParticipanteId).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Classificacao>(e =>
        {
            e.ToTable("classificacoes");
            e.HasOne(c => c.Torneio).WithMany(t => t.Classificacoes).HasForeignKey(c => c.TorneioId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.Participante).WithMany().HasForeignKey(c => c.ParticipanteId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(c => new { c.TorneioId, c.ParticipanteId }).IsUnique();
        });

        builder.Entity<SolicitacaoInscricao>(e =>
        {
            e.ToTable("solicitacoes_inscricao");
            e.HasOne(s => s.Torneio).WithMany(t => t.Solicitacoes).HasForeignKey(s => s.TorneioId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(s => s.Usuario).WithMany().HasForeignKey(s => s.UsuarioId).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<HistoricoPareamento>(e =>
        {
            e.ToTable("historico_pareamento");
            e.HasOne(h => h.Participante1).WithMany(p => p.HistoricosPareamento).HasForeignKey(h => h.Participante1Id).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(h => h.Participante2).WithMany().HasForeignKey(h => h.Participante2Id).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Notificacao>(e =>
        {
            e.ToTable("notificacoes");
            e.HasOne(n => n.Usuario).WithMany(u => u.Notificacoes).HasForeignKey(n => n.UsuarioId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<EstatisticaJogador>().ToTable("estatisticas_jogador");
        builder.Entity<Perfil>().ToTable("perfis");
        builder.Entity<Deck>().ToTable("decks");
        builder.Entity<Comandante>().ToTable("comandantes");

        builder.Entity<IdentityRole<Guid>>().ToTable("roles");
        builder.Entity<IdentityUserRole<Guid>>().ToTable("user_roles");
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("user_claims");
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("user_logins");
        builder.Entity<IdentityRoleClaim<Guid>>().ToTable("role_claims");
        builder.Entity<IdentityUserToken<Guid>>().ToTable("user_tokens");
    }
}
