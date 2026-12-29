using IsleOfSecretsApi.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.DataProtection;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.Strict);
builder.Services.AddOpenApi();
builder.Services.AddDataProtection().SetApplicationName("IsleOfSecrets.Save.v1");
var dev = builder.Environment.IsDevelopment();
var connection = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connection)) throw new InvalidOperationException("Set ConnectionStrings__DefaultConnection.");
var sqlite = dev && builder.Configuration["TestDb"] is not null;
builder.Services.AddDbContext<AppDbContext>(o =>
{
    if (sqlite) o.UseSqlite(builder.Configuration["TestDb"]);
    else o.UseSqlServer(connection);
});
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (args.Contains("--schema-only"))
    {
        Console.WriteLine(db.Database.GenerateCreateScript());
        return;
    }
    if (dev || args.Contains("--init-db")) await db.Database.EnsureCreatedAsync();
    if (args.Contains("--init-db")) return;
}
if (!dev) { app.UseHsts(); app.UseHttpsRedirection(); }
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api"))
    {
        context.Response.Headers.CacheControl = "no-store";
        if (context.Request.Headers["Sec-Fetch-Site"] == "cross-site")
        {
            context.Response.StatusCode = 403;
            return;
        }
    }
    try { await next(); }
    catch (DbUpdateConcurrencyException) { context.Response.StatusCode = 409; }
});
if (dev)
{
    app.MapOpenApi();
    app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "Isle of Secrets"));
}
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();
app.MapGet("/api/health", async (AppDbContext db) =>
{
    try { await db.GameSessions.AnyAsync(); return Results.Ok(new { status = "connected" }); }
    catch { return Results.StatusCode(503); }
});
app.Run();
