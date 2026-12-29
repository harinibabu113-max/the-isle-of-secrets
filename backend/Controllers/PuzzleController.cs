using IsleOfSecretsApi.Data;
using IsleOfSecretsApi.DTOs;
using IsleOfSecretsApi.Models;
using IsleOfSecretsApi.Services;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IsleOfSecretsApi.Controllers;

[Route("api/Puzzle")]
public class PuzzleController(AppDbContext context, IDataProtectionProvider protection)
    : ExpeditionController(context, protection)
{
    [HttpGet("status")]
    public async Task<IActionResult> Status()
    {
        var g = await Current();
        if (g == null) return Missing();
        var n = g.CurrentLevel;
        var rows = await Db.PuzzleProgresses.AsNoTracking().Where(p => p.GameSessionId == g.GameSessionId && p.LevelNumber == n).ToListAsync();
        var solved = rows.Where(p => p.IsSolved).Select(p => p.PuzzleId).ToHashSet();
        return Ok(new
        {
            levelNumber = n,
            required = Rules.Ids[n],
            remaining = Rules.Ids[n].Where(k => !solved.Contains(k)),
            mode = n is 3 or 4 ? "checkpoint" : "answer",
            progress = rows
        });
    }

    [HttpPost("verify")]
    public async Task<IActionResult> Verify(AnswerInput input)
    {
        var g = await Current();
        if (g == null) return Missing();
        int n = input.LevelNumber;
        if (g.SelectedCharacter == null) return BadRequest("Choose a protagonist first.");
        if (g.CurrentLevel != n || g.IsGameCompleted) return StatusCode(403, "Use the active level.");
        if (n is 3 or 4) return BadRequest("Submit this room's snapshot to PUT /api/Save.");
        var level = await Levels(g.GameSessionId).SingleAsync(l => l.LevelNumber == n);
        var ids = Rules.Ids[n];
        int index = Array.IndexOf(ids, input.PuzzleId);
        if (index < 0) return BadRequest("Unknown puzzle ID. Check GET /api/Puzzle/status.");
        var rows = await Db.PuzzleProgresses.Where(p => p.GameSessionId == g.GameSessionId && p.LevelNumber == n).ToListAsync();
        if (ids.Take(index).Any(key => !rows.Any(p => p.PuzzleId == key && p.IsSolved)))
            return Conflict("Solve the previous puzzle first.");
        var row = rows.SingleOrDefault(p => p.PuzzleId == input.PuzzleId);
        if (row == null)
        {
            row = new PuzzleProgress { GameSessionId = g.GameSessionId, LevelNumber = n, PuzzleId = input.PuzzleId };
            Db.PuzzleProgresses.Add(row);
        }
        if (!row.IsSolved)
        {
            row.Attempts++;
            level.Attempts++;
            g.LastSavedAt = DateTime.UtcNow;
            row.IsSolved = Rules.Verify(n, index, input.Answer);
            if (row.IsSolved) row.SolvedAt = g.LastSavedAt;
            await Db.SaveChangesAsync();
        }
        return Ok(new { row.PuzzleId, row.IsSolved, row.Attempts });
    }
}
