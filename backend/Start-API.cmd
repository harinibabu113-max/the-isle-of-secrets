@echo off
cd /d "%~dp0"
echo Open http://localhost:5084/swagger once the server is listening.
echo Leave this window open during testing. Press Ctrl+C to stop.
set "ASPNETCORE_ENVIRONMENT=Development"
dotnet run --project IsleOfSecretsApi.csproj --no-launch-profile --urls http://localhost:5084
if errorlevel 1 pause
