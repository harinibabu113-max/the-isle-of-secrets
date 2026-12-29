# The Isle of Secrets

## Play on a Windows x64 PC

1. Extract the entire ZIP to a writable folder. Stop the older API in Visual Studio.
2. Double-click START-GAME.bat. Leave the console open. The game opens in your default browser when the database is ready. If necessary, copy the Game URL printed there into Chrome or Edge.
3. Pick Start Expedition, watch or skip the introductions, choose Lara or Ethan, confirm and enter the first location. To resume, use Continue Expedition in the same browser profile, then Enter Location.
4. Close the game window after the last save and press Ctrl+C in the console to stop the server.

The prebuilt game needs ASP.NET Core Runtime 10 x64 (included in the .NET 10 SDK). No npm, Visual Studio or SSMS window is needed for play. This is a local build. Each computer runs its own copy.

**SQL Server mode** uses Windows authentication on the default local instance (.) and IsleSecretsApiDB. It creates a missing database with permission. It does not migrate older schemas. To use another instance edit runtime/appsettings.Development.json and its source in backend. The launcher checks for a trusted development certificate and chooses https://localhost:7084 if available, otherwise http://localhost:5084.

**DEMO-OFFLINE.bat** uses SQLite in runtime/isle-demo.db on http://localhost:5085. This separate save is useful for demonstrations without SQL Server. Keep the extracted folder. No SQL data is transferred.

## Checking progress

Use the same URL and browser profile. Open /api/health for connection status, /api/Level/progress for level counts, /api/Save for the checkpoint, or /swagger to inspect the API. Starting a new expedition and confirming a character replaces the browser's active save. Use a different browser profile for each player. Use one tab for gameplay. The cookie and the server's local Data Protection keys are required for Continue. Earlier browser-only saves are not imported. A different IIS Express key store may prevent access to an earlier test session.

Level 1 check: complete the first puzzle, reach the second, refresh and continue. After the chest, return to the map and enter Level 2. Check currentLevel is 2. Checkpoints cover milestones and scene state. Temporary inputs, animations and some puzzle interactions restart. Keep this development build local.

## Source

React and Vite are in src. The .NET 10 solution is backend/IsleSecrets.slnx. The server hosts the compiled game and API on one origin. For edits, stop the launcher and run REBUILD-GAME.bat with Node 22.12+, npm, .NET 10 SDK and internet access. This regenerates backend/wwwroot and publishes to runtime. For separate development run the API on http://localhost:5084 in Development and npm.cmd ci followed by npm.cmd run dev in the root. See backend/README.md for API details.


## Updated team build

Frontend revision 32b2fc371f8fc96d92df8b604c0f92d91fe8e874. The two Windows launchers use the local build in runtime. Keep runtime for local testing only. A fresh extraction has no SQLite saves. Keep the old folder if you need its offline save.

## Hosting preparation

The included Dockerfile builds the game and API together. It needs a separate SQL Server database. From this folder build with `docker build -t isle-game .`. Keep the application behind an HTTPS endpoint that forwards to internal port 8080. Require HTTPS at the hosting edge and restrict direct access to the internal port. Keep production mode enabled. Supply the host secret ConnectionStrings__DefaultConnection with the hosted database connection string. Use a trusted certificate. Keep secrets outside the ZIP and repository.

Initialize an empty dedicated SQL database with backend/SQL-Server-Empty-Database.sql once. Do not run this script against existing tables. Use persistent writable storage for /home/app/.aspnet/DataProtection-Keys for the container user. Keep one instance for the first trial. Check /api/health on the HTTPS domain and test Continue after a restart and separate browser profiles before sharing. This is a casual game with some client-side checks. Use host request limits for a public event. The ZIP is source and a Windows demo, not a live deployment.

## Tests

Tested the bundled React app with the .NET API in Chromium using temporary SQLite databases. Verified entry and checkpoint writes across eight levels with prepared progress, Level 1 including reload and Level 2 unlock, and all Level 8 puzzles through the closing scene and 100 percent completion. Ending timers were accelerated for testing. Prepared solved states tested the Level 5 gate and Level 6 reward transitions. The API smoke test passed. Windows launch, SQL Server, Docker deployment, simultaneous event load and a single uninterrupted all-level playthrough were not tested.
