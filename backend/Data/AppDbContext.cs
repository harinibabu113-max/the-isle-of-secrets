using Microsoft.EntityFrameworkCore;
using IsleOfSecretsApi.Models;
namespace IsleOfSecretsApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<GameSession> GameSessions => Set<GameSession>();
    public DbSet<LevelProgress> LevelProgresses => Set<LevelProgress>();
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<Evidence> Evidences => Set<Evidence>();
    public DbSet<PuzzleProgress> PuzzleProgresses => Set<PuzzleProgress>();
    protected override void OnModelCreating(ModelBuilder model)
    {
        foreach (var child in new[] { typeof(LevelProgress), typeof(Inventory), typeof(Evidence), typeof(PuzzleProgress) })
            model.Entity(child).HasOne(typeof(GameSession)).WithMany().HasForeignKey("GameSessionId");
        model.Entity<LevelProgress>().HasIndex(l => new { l.GameSessionId, l.LevelNumber }).IsUnique();
        model.Entity<PuzzleProgress>().HasIndex(p => new { p.GameSessionId, p.LevelNumber, p.PuzzleId }).IsUnique();
    }
}
