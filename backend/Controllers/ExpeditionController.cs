using IsleOfSecretsApi.Data;
using IsleOfSecretsApi.Models;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;

namespace IsleOfSecretsApi.Controllers;

[ApiController]
public abstract class ExpeditionController(AppDbContext context, IDataProtectionProvider protection) : ControllerBase
{
    protected readonly AppDbContext Db = context;
    readonly string Cookie = context.Database.IsSqlite() ? "IsleSecretsDemo" : "IsleSecretsApiExpedition";
    readonly ITimeLimitedDataProtector token = protection.CreateProtector("Expedition.v1").ToTimeLimitedDataProtector();

    protected void Remember(Guid id)
    {
        var lifetime = TimeSpan.FromDays(365);
        Response.Cookies.Append(Cookie, token.Protect(id.ToString(), lifetime), new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps || !HttpContext.RequestServices
                .GetRequiredService<IWebHostEnvironment>().IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            MaxAge = lifetime,
            Path = "/api"
        });
    }

    protected async Task<GameSession?> Current()
    {
        if (!Request.Cookies.TryGetValue(Cookie, out var value)) return null;
        try
        {
            if (Guid.TryParse(token.Unprotect(value), out var id) &&
                (!Request.Headers.TryGetValue("X-Expedition", out var expected) || expected == id.ToString()))
                return await Db.GameSessions.FindAsync(id);
        }
        catch (CryptographicException) { return null; }
        return null;
    }

    protected IActionResult Missing() => NotFound("Start an expedition in this browser first.");
    protected IQueryable<LevelProgress> Levels(Guid id) =>
        Db.LevelProgresses.Where(l => l.GameSessionId == id).OrderBy(l => l.LevelNumber);

    protected async Task<object> Details(Guid id, int? number = null)
    {
        var levels = await Levels(id).AsNoTracking()
            .Where(l => number == null || l.LevelNumber == number).ToListAsync();
        var inventory = await Db.Inventories.AsNoTracking()
            .Where(i => i.GameSessionId == id && (number == null || i.LevelNumber == number)).ToListAsync();
        var evidence = await Db.Evidences.AsNoTracking()
            .Where(i => i.GameSessionId == id && (number == null || i.LevelNumber == number)).ToListAsync();
        var puzzles = await Db.PuzzleProgresses.AsNoTracking()
            .Where(i => i.GameSessionId == id && (number == null || i.LevelNumber == number)).ToListAsync();
        return new { levels, inventory, evidence, puzzles };
    }
}
