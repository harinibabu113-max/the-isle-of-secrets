using IsleOfSecretsApi.Services;
using IsleOfSecretsApi.Data;
using IsleOfSecretsApi.DTOs;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IsleOfSecretsApi.Controllers;

[Route("api/Level")]
public class LevelController(AppDbContext context, IDataProtectionProvider protection)
    : ExpeditionController(context, protection)
{
    [HttpGet("all")]
    public async Task<IActionResult> All()
    {
        var g = await Current();
        if (g == null) return Missing();
        return Ok(await Levels(g.GameSessionId).AsNoTracking().ToListAsync());
    }

    [HttpGet("enter/{levelNumber:int}")]
    public async Task<IActionResult> Enter(int levelNumber)
    {
        if (levelNumber is < 1 or > 8) return BadRequest("Use a level from 1 to 8.");
        var g = await Current();
        if (g == null) return Missing();
        if (g.SelectedCharacter == null) return BadRequest("Choose Ethan or Lara first.");
        var l = await Levels(g.GameSessionId).SingleOrDefaultAsync(x => x.LevelNumber == levelNumber);
        if (l == null) return NotFound();
        if (!l.IsUnlocked) return StatusCode(403, "This level is locked.");
        return Ok(new { g.SelectedCharacter, l.LevelNumber, l.IsUnlocked, l.IsCompleted, l.CheckpointData, l.HintsUsed, l.Attempts });
    }

    [HttpPut("complete")]
    public Task<IActionResult> CompleteFromBody(LevelInput input) => Complete(input.LevelNumber);

    [HttpPut("complete/{levelNumber:int}")]
    public async Task<IActionResult> Complete(int levelNumber)
    {
        if (levelNumber is < 1 or > 8) return BadRequest("Use a level from 1 to 8.");
        var g = await Current();
        if (g == null) return Missing();
        if (g.SelectedCharacter == null) return BadRequest("Choose Ethan or Lara first.");
        var levels = await Levels(g.GameSessionId).ToListAsync();
        var level = levels.SingleOrDefault(l => l.LevelNumber == levelNumber);
        if (level == null) return NotFound();
        if (!level.IsUnlocked) return StatusCode(403, "This level is locked.");
        if (level.IsCompleted) return Ok(new { message = "Already completed", g.CurrentLevel, g.IsGameCompleted });
        if (g.CurrentLevel != levelNumber || levels.Count(l => l.IsCompleted && l.LevelNumber < levelNumber) != levelNumber - 1)
            return Conflict("Complete the previous levels first.");
        var solved = await Db.PuzzleProgresses.AsNoTracking()
            .Where(p => p.GameSessionId == g.GameSessionId && p.LevelNumber == levelNumber && p.IsSolved)
            .Select(p => p.PuzzleId).ToListAsync();
        var missing = Rules.Ids[levelNumber].Except(solved).ToArray();
        if (missing.Length > 0) return Conflict(new { message = "Finish required puzzles first.", missing });
        level.IsCompleted = true;
        level.CompletedAt = g.LastSavedAt = DateTime.UtcNow;
        g.IsIntroCompleted = true;
        if (levelNumber < 8)
        {
            var next = levels.SingleOrDefault(l => l.LevelNumber == levelNumber + 1);
            if (next == null) return Conflict("Missing next level record.");
            next.IsUnlocked = true;
            g.CurrentLevel = levelNumber + 1;
        }
        else
        {
            g.IsGameCompleted = true;
            g.CompletedAt = g.LastSavedAt;
        }
        await Db.SaveChangesAsync();
        return Ok(new
        {
            completedLevel = levelNumber,
            unlockedLevel = levelNumber < 8 ? levelNumber + 1 : (int?)null,
            g.CurrentLevel,
            gameCompleted = g.IsGameCompleted,
            finalRevealUnlocked = g.IsGameCompleted
        });
    }

    [HttpGet("progress")]
    public async Task<IActionResult> Progress()
    {
        var g = await Current();
        if (g == null) return Missing();
        var count = await Levels(g.GameSessionId).CountAsync(l => l.IsCompleted);
        return Ok(new
        {
            g.SelectedCharacter,
            g.CurrentLevel,
            totalLevels = 8,
            completedLevels = count,
            remainingLevels = 8 - count,
            progressPercentage = count * 12.5,
            g.IsGameCompleted,
            finalRevealUnlocked = g.IsGameCompleted
        });
    }
}
