using IsleOfSecretsApi.Services;
using IsleOfSecretsApi.Data;
using IsleOfSecretsApi.DTOs;
using IsleOfSecretsApi.Models;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace IsleOfSecretsApi.Controllers;

[Route("api/Save")]
public class SaveController(AppDbContext context, IDataProtectionProvider protection)
    : ExpeditionController(context, protection)
{
    [HttpGet]
    public async Task<IActionResult> Read()
    {
        var g = await Current();
        if (g == null) return Missing();
        return Ok(await Details(g.GameSessionId));
    }

    // Patch the current level. Omitted fields stay unchanged. Repeating the
    // same item, clue or puzzle key updates that entry instead of duplicating it.
    [HttpPut]
    [RequestSizeLimit(524288)]
    public async Task<IActionResult> Save(CheckpointInput input)
    {
        var game = await Current();
        if (game == null) return Missing();
        if (game.SelectedCharacter == null) return BadRequest("Select a character first.");
        var id = game.GameSessionId;
        var n = input.LevelNumber;
        var level = await Levels(id).SingleOrDefaultAsync(l => l.LevelNumber == n);
        if (level == null) return NotFound();
        if (!level.IsUnlocked) return StatusCode(403, "Level locked.");
        if (level.IsCompleted || n != game.CurrentLevel) return Conflict("Save the active level only.");
        HashSet<string>? flags = null;
        string[]? held = null;
        string[] notes = [];
        var data = input.CheckpointData;
        if (data.ValueKind == JsonValueKind.Object)
        {
            if (data.TryGetProperty("hero", out var hero) && hero.ToString() != game.SelectedCharacter)
                return BadRequest("Wrong character.");
            if (n is 3 or 4)
            {
                if(data.TryGetProperty("resetRoom",out var restart) && restart.ValueKind==JsonValueKind.True && data.TryGetProperty("flags",out var fresh) && fresh.ValueKind==JsonValueKind.Object && !fresh.EnumerateObject().Any()) {
                    level.CheckpointData=null;
                    var prior=await Db.PuzzleProgresses.Where(p=>p.GameSessionId==id && p.LevelNumber==n).ToListAsync();
                    foreach(var row in prior){row.IsSolved=false;row.SolvedAt=null;}
                }
                var error = Rules.ValidateState(n, data, level.CheckpointData, out flags);
                if (error != null) return BadRequest(error);
                try
                {
                    held = ReadNames(data, "inv", 100);
                    notes = ReadNames(data, "notes", 150) ?? [];
                }
                catch (ArgumentException) { return BadRequest("Invalid inventory or notes."); }
                if (data.TryGetProperty("hints", out var hints))
                {
                    if (hints.ValueKind != JsonValueKind.Object) return BadRequest("Expected a hints object.");
                    int total = 0;
                    foreach (var hint in hints.EnumerateObject())
                    {
                        if (hint.Value.ValueKind != JsonValueKind.Number || !hint.Value.TryGetInt32(out var count) || count < 0 || count > 1000 || total > 999000)
                            return BadRequest("Invalid hint count.");
                        total += count;
                    }
                    level.HintsUsed = Math.Max(total, level.HintsUsed);
                }
            }
            level.CheckpointData = data.GetRawText();
        }
        else if (data.ValueKind != JsonValueKind.Undefined) return BadRequest("Use a JSON object for checkpointData.");

        var items = await Db.Inventories.Where(i => i.GameSessionId == id && i.LevelNumber == n).ToListAsync();
        if (held != null) foreach (var item in items) item.IsUsed = !held.Contains(item.ItemName, StringComparer.OrdinalIgnoreCase);
        foreach (var entry in (input.Inventory ?? []).Concat((held ?? []).Select(k => new ItemInput { ItemName = k })))
        {
            if (entry == null) return BadRequest();
            var key = entry.ItemName.Trim();
            var item = items.FirstOrDefault(i => i.ItemName.Equals(key, StringComparison.OrdinalIgnoreCase));
            if (item == null)
            {
                item = new Inventory { GameSessionId = id, LevelNumber = n, ItemName = key };
                items.Add(item);
                Db.Inventories.Add(item);
            }
            item.IsUsed = entry.IsUsed;
        }
        var clues = await Db.Evidences.Where(i => i.GameSessionId == id && i.LevelNumber == n).ToListAsync();
        foreach (var entry in (input.Evidence ?? []).Concat(notes.Select(k => new ClueInput { EvidenceName = k })))
        {
            if (entry == null) return BadRequest();
            var key = entry.EvidenceName.Trim();
            var clue = clues.FirstOrDefault(i => i.EvidenceName.Equals(key, StringComparison.OrdinalIgnoreCase));
            if (clue == null)
            {
                clue = new Evidence { GameSessionId = id, LevelNumber = n, EvidenceName = key };
                clues.Add(clue);
                Db.Evidences.Add(clue);
            }
            clue.Description = entry.Description ?? clue.Description;
        }
        var puzzles = await Db.PuzzleProgresses.Where(i => i.GameSessionId == id && i.LevelNumber == n).ToListAsync();
        if (flags != null)
        {
            foreach (var key in Rules.Ids[n])
            {
                var row = puzzles.SingleOrDefault(p => p.PuzzleId == key);
                if (row == null && flags.Contains(key))
                {
                    row = new PuzzleProgress { GameSessionId = id, LevelNumber = n, PuzzleId = key };
                    puzzles.Add(row);
                    Db.PuzzleProgresses.Add(row);
                }
                if (row == null) continue;
                if (row.IsSolved && !flags.Contains(key)) return Conflict("Outdated checkpoint. Reload the latest save.");
                if (flags.Contains(key)) { row.IsSolved = true; row.SolvedAt ??= DateTime.UtcNow; }
            }
        }
        foreach (var entry in input.Puzzles ?? [])
        {
            if (entry == null) return BadRequest();
            var key = entry.PuzzleId.Trim();
            if (!Rules.Ids[n].Contains(key)) return BadRequest("Unknown puzzle ID.");
            var puzzle = puzzles.FirstOrDefault(i => i.PuzzleId.Equals(key, StringComparison.OrdinalIgnoreCase));
            if (puzzle == null)
            {
                puzzle = new PuzzleProgress { GameSessionId = id, LevelNumber = n, PuzzleId = key };
                puzzles.Add(puzzle);
                Db.PuzzleProgresses.Add(puzzle);
            }
            puzzle.HintsUsed = Math.Max(entry.HintsUsed, puzzle.HintsUsed);
            puzzle.Attempts = Math.Max(entry.Attempts, puzzle.Attempts);
            if (entry.IsSolved && !puzzle.IsSolved) return Conflict("Submit the answer or checkpoint first.");
        }
        if (items.Count > 128 || clues.Count > 128 || puzzles.Count > 128) return BadRequest("Level storage limit reached.");
        level.HintsUsed = Math.Max(level.HintsUsed, Math.Max(input.HintsUsed ?? 0, puzzles.Sum(p => p.HintsUsed)));
        level.Attempts = Math.Max(level.Attempts, Math.Max(input.Attempts ?? 0, puzzles.Sum(p => p.Attempts)));
        game.LastSavedAt = DateTime.UtcNow;
        await Db.SaveChangesAsync();
        return Ok(new { level.LevelNumber, game.LastSavedAt, level.Attempts, level.HintsUsed });
    }

    private static string[]? ReadNames(JsonElement data, string key, int maxLength)
    {
        if (!data.TryGetProperty(key, out var list)) return null;
        if (list.ValueKind != JsonValueKind.Array || list.GetArrayLength() > 128) throw new ArgumentException();
        return list.EnumerateArray().Select(v =>
        {
            var name = v.ValueKind == JsonValueKind.String ? v.GetString()?.Trim() : null;
            if (string.IsNullOrWhiteSpace(name) || name.Length > maxLength) throw new ArgumentException();
            return name;
        }).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
    }
}
