using System.ComponentModel.DataAnnotations;
using System.Text.Json;
namespace IsleOfSecretsApi.DTOs;

public class CharacterInput
{
    [Required, RegularExpression("^(Ethan|Lara)$")]
    public string SelectedCharacter { get; set; } = "";
}
public class LevelInput
{
    [Range(1, 8)] public int LevelNumber { get; set; }
}
public class PuzzleInput
{
    [Required, MaxLength(100)] public string PuzzleId { get; set; } = "";
    public bool IsSolved { get; set; }
    [Range(0, 100000)] public int Attempts { get; set; }
    [Range(0, 100000)] public int HintsUsed { get; set; }
}
public class ItemInput
{
    [Required, MaxLength(100)] public string ItemName { get; set; } = "";
    public bool IsUsed { get; set; }
}
public class ClueInput
{
    [Required, MaxLength(150)] public string EvidenceName { get; set; } = "";
    [MaxLength(2000)] public string? Description { get; set; }
}
public class CheckpointInput : LevelInput
{
    public JsonElement CheckpointData { get; set; }
    [MaxLength(128)] public PuzzleInput[]? Puzzles { get; set; }
    [MaxLength(128)] public ItemInput[]? Inventory { get; set; }
    [MaxLength(128)] public ClueInput[]? Evidence { get; set; }
    [Range(0, 1000000)] public int? HintsUsed { get; set; }
    [Range(0, 1000000)] public int? Attempts { get; set; }
}

public class AnswerInput : LevelInput
{
    [Required, MaxLength(100)] public string PuzzleId { get; set; } = "";
    [Required, MaxLength(512)] public string Answer { get; set; } = "";
}
