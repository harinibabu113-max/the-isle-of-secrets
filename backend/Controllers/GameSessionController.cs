using IsleOfSecretsApi.Data;
using IsleOfSecretsApi.DTOs;
using IsleOfSecretsApi.Models;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IsleOfSecretsApi.Controllers;

[Route("api/GameSession")]
public class GameSessionController(AppDbContext context, IDataProtectionProvider protection)
    : ExpeditionController(context, protection)
{
    [HttpPost("start")]
    public async Task<IActionResult> Start()
    {
        var game = new GameSession();
        Db.GameSessions.Add(game);
        for (int i = 1; i <= 8; i++)
            Db.LevelProgresses.Add(new LevelProgress
            {
                GameSessionId = game.GameSessionId,
                LevelNumber = i,
                IsUnlocked = i == 1
            });
        await Db.SaveChangesAsync();
        Remember(game.GameSessionId);
        return Ok(new { message = "Expedition started successfully", game.GameSessionId, game.CurrentLevel, game.StartedAt });
    }

    [HttpPut("select-character")]
    public async Task<IActionResult> SelectCharacter(CharacterInput input)
    {
        var game = await Current();
        if (game == null) return Missing();
        if (game.SelectedCharacter != null && game.SelectedCharacter != input.SelectedCharacter)
            return Conflict("This expedition already has a protagonist.");
        game.SelectedCharacter = input.SelectedCharacter;
        game.LastSavedAt = DateTime.UtcNow;
        await Db.SaveChangesAsync();
        return Ok(new { game.SelectedCharacter, game.CurrentLevel });
    }

    [HttpPut("intro-complete")]
    public async Task<IActionResult> Intro()
    {
        var game = await Current();
        if (game == null) return Missing();
        if (game.SelectedCharacter == null) return BadRequest("Choose Ethan or Lara first.");
        game.IsIntroCompleted = true;
        game.LastSavedAt = DateTime.UtcNow;
        await Db.SaveChangesAsync();
        return Ok(new { game.IsIntroCompleted });
    }

    [HttpGet("continue")]
    public async Task<IActionResult> Resume()
    {
        var g = await Current();
        if (g == null) return Missing();
        var levels = await Levels(g.GameSessionId).AsNoTracking().ToArrayAsync();
        return Ok(new
        {
            g.GameSessionId,
            g.SelectedCharacter,
            g.CurrentLevel,
            g.IsIntroCompleted,
            g.IsGameCompleted,
            g.LastSavedAt,
            levels,
            finalRevealUnlocked = g.IsGameCompleted,
            game = new
            {
                version = 1,
                hero = g.SelectedCharacter,
                introDone = g.IsIntroCompleted,
                completed = levels.Where(l => l.IsCompleted).Select(l => l.LevelNumber),
                unlocked = levels.Where(l => l.IsUnlocked).Select(l => l.LevelNumber)
            }
        });
    }
}
