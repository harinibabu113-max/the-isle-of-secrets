using System.ComponentModel.DataAnnotations;
namespace IsleOfSecretsApi.Models;

public class GameSession
{
    public Guid GameSessionId { get; set; } = Guid.NewGuid();
    [MaxLength(20)] public string? SelectedCharacter { get; set; }
    public int CurrentLevel { get; set; } = 1;
    public bool IsIntroCompleted { get; set; }
    public bool IsGameCompleted { get; set; }
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    [ConcurrencyCheck] public DateTime LastSavedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}
public class LevelProgress
{
    public int LevelProgressId { get; set; }
    public Guid GameSessionId { get; set; }
    public int LevelNumber { get; set; }
    public bool IsUnlocked { get; set; }
    public bool IsCompleted { get; set; }
    public int HintsUsed { get; set; }
    public int Attempts { get; set; }
    public string? CheckpointData { get; set; }
    public DateTime? CompletedAt { get; set; }
}
public class Inventory
{
    public int InventoryId { get; set; }
    public Guid GameSessionId { get; set; }
    public int LevelNumber { get; set; }
    [MaxLength(100)] public required string ItemName { get; set; }
    public bool IsUsed { get; set; }
    public DateTime CollectedAt { get; set; } = DateTime.UtcNow;
}
public class Evidence
{
    public int EvidenceId { get; set; }
    public Guid GameSessionId { get; set; }
    public int LevelNumber { get; set; }
    [MaxLength(150)] public required string EvidenceName { get; set; }
    public string? Description { get; set; }
    public DateTime DiscoveredAt { get; set; } = DateTime.UtcNow;
}
public class PuzzleProgress
{
    public int PuzzleProgressId { get; set; }
    public Guid GameSessionId { get; set; }
    public int LevelNumber { get; set; }
    [MaxLength(100)] public required string PuzzleId { get; set; }
    public bool IsSolved { get; set; }
    public int Attempts { get; set; }
    public int HintsUsed { get; set; }
    public DateTime? SolvedAt { get; set; }
}
