# The Isle of Secrets | API for eight levels

This folder contains the server and a compiled game in wwwroot. Use START-GAME.bat one folder up to run the bundle. These notes are for source development.

## First run on Windows

1. Stop your old API. Extract this entire ZIP to a new folder. Keep the original project.
2. With the .NET 10 SDK installed and your local SQL Server running, double-click Start-API.cmd. Wait for “Now listening on”. Keep the window open. Visit http://localhost:5084/swagger in Chrome.
3. Alternatively open IsleSecrets.slnx in Visual Studio 2026, choose IsleOfSecretsApi and use Ctrl+F5. Visit https://localhost:7084/swagger. Stick to one profile and browser during a test.
4. GET /api/health → Try it out → Execute should return connected. In SSMS refresh Databases → IsleSecretsApiDB → Tables. Default connection is Windows Authentication, server dot. The first local run creates the database if missing. It needs permission. No migration commands are required.

This version shares the previous downloadable API's five tables (IsleSecretsApiDB). It does not import the manual project's IsleOfSecretsDB. Use a separate test browser profile for a fresh session. A new start switches the browser to a new save. Do not delete existing databases. If your instance is named, edit appsettings.Development.json, for example Server=.\\SQLEXPRESS. EnsureCreated cannot upgrade an incompatible existing database. Choose a fresh database name if needed. SQL-Server-Empty-Database.sql is optional, only for an empty dedicated database.

## First Swagger check

Use Try it out → Execute on each route below. Replace Swagger's sample JSON entirely. A 409 when required puzzles are missing is expected.

1. POST /api/GameSession/start once. No body.
2. PUT /api/GameSession/select-character with {"selectedCharacter":"Lara"} or {"selectedCharacter":"Ethan"}.
3. PUT /api/GameSession/intro-complete after the dialogue.
4. GET /api/Level/all should show eight levels. Only 1 is unlocked. GET /api/Level/enter/1 should return 200. Entering 5 now returns 403.
5. GET /api/Puzzle/status lists the required puzzle IDs and remaining progress.
6. POST /api/Puzzle/verify with {"levelNumber":1,"puzzleId":"letter","answer":"NORTH"}. Check isSolved. A wrong answer returns false and counts an attempt.
7. PUT /api/Save with this example for Lara. Change hero if you picked Ethan.

```json
{
  "levelNumber": 1,
  "checkpointData": {"hero":"Lara","activePuzzle":2},
  "inventory": [{"itemName":"letter","isUsed":false}],
  "evidence": [{"evidenceName":"mark","description":"Mark on the letter"}],
  "puzzles": [{"puzzleId":"letter","hintsUsed":1}]
}
```

8. GET /api/Save returns checkpoints, inventory, evidence and puzzle records. GET /api/GameSession/continue returns the map object under game and progress under levels. Parse each non-null checkpointData string once.
9. Verify photo and chest with the in-game values. Submit PUT /api/Level/complete with {"levelNumber":1} or PUT /api/Level/complete/1. GET /api/Level/progress will show 12.5 percent. Continue up to 8.

## React integration

Call relative /api URLs from the same origin. Use a Vite proxy to http://localhost:5084 during local development. Keep the API and site on one HTTPS origin when publishing. A protected HttpOnly cookie identifies the save for up to 365 days. Losing the cookie or the server's key ring loses access.

The React game sends these events and queues checkpoint writes. Read src/game/landing/expedition.js from the project root for the adapter.

| Level | How the client should report progress |
|---|---|
| 1 | Verify letter direction, photo grid cell, then chest as direction&#124;coordinate&#124;cipher. |
| 2 | Verify workstation answer, decoded journal plaintext, then route as track&#124;marker1&#124;marker2&#124;marker3&#124;route name. |
| 3 | Send the complete useLevelState object under checkpointData. Keep seed, flags, inv, notes, hints and data. Cabinet page and compass may arrive in either order. |
| 4 | Send the same state shape. Photo discoveries can arrive in any order. Preserve the internal item key cap for the bracelet. |
| 5 | Verify stage1 to stage3 with the same raw text passed to handleVerifyAnswer. |
| 6 | Verify stage1 to stage4 with the raw submissions. Stage 2 joins the ordered fragment IDs with commas. |
| 7 | Verify stage1 as right + left + ticket, stage2 as the answer, stage3 as pick + joined route. |
| 8 | Verify stage1 as staff&#124;unit&#124;position, stage2 as card&#124;record, stage3 as identity. After the final pass call complete/8 and check finalRevealUnlocked. The ending artwork and story stay in React. |

Level 8 records completion at the final successful access check. The closing scenes remain visible in levels 7 and 8.

Answer levels use the final submissions for each major puzzle. Intermediate clicks and mini-steps remain client-side. For 3 and 4, the server validates checkpoint order and seed consistency, not the individual randomized solutions. This is a casual play system, not anti-cheat. Reusing the same seed is required within an expedition. A new expedition resets progression. Sending isSolved=true in the generic save body cannot unlock a puzzle.

A checkpoint is a full JSON snapshot whenever supplied. Omit it for metadata-only changes. Include scene, step, chosen clues or other resumable state as needed. Avoid audio, file blobs, raw passwords and large assets. Inventory and evidence upsert by name. Puzzle hints and attempts are cumulative totals. Levels 3 and 4 automatically mirror inv, notes and hint counts. The other levels need the explicit arrays shown above. Limit each collection to 128 entries and the request to 512 KiB.

## Tests and deployment

Run tests in a fresh development database only. In PowerShell set $env:TestDb = "Data Source=smoke.db" then run dotnet run --project IsleOfSecretsApi.csproj. In another terminal run python tests/smoke.py with Python 3. Stop the host and remove the variable with Remove-Item Env:TestDb. The SQLite override is development only.

To publish, run dotnet publish IsleOfSecretsApi.csproj -c Release -o ../publish. Configure ConnectionStrings__DefaultConnection externally with trusted SQL Server TLS. Provision a new empty database with the SQL script or run dotnet IsleOfSecretsApi.dll --init-db once with appropriate permissions. Use HTTPS and persist ASP.NET Data Protection keys. Set proxy limits and rate limits before exposing the API publicly. Swagger runs in Development only.
