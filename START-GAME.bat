@echo off
setlocal
pushd "%~dp0runtime" || goto fail
set "ASPNETCORE_ENVIRONMENT=Development"
set "DOTNET_ENVIRONMENT=Development"
set "TestDb="
set "GAME_URL=http://localhost:5084"
dotnet dev-certs https --check --trust >nul 2>&1
if not errorlevel 1 set "GAME_URL=https://localhost:7084"
if /I "%~1"=="demo" (
  set "TestDb=Data Source=isle-demo.db"
  set "GAME_URL=http://localhost:5085"
  echo Demo mode - local SQLite save
) else (
  echo SQL Server mode - IsleSecretsApiDB
)
echo Keep this window open while playing.
echo Game: %GAME_URL%/?build=confirm2
echo API:  %GAME_URL%/swagger
start "" /b powershell.exe -NoProfile -Command "for($i=0;$i -lt 35;$i++){ Start-Sleep 1; try { if((Invoke-RestMethod -Uri ($env:GAME_URL+'/api/health') -TimeoutSec 2).status -eq 'connected'){$url=$env:GAME_URL+'/?build=confirm2'; $local=Get-Content -Raw 'wwwroot/index.html'; $remote=(Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 3).Content; if($remote.Trim() -eq $local.Trim()){Start-Process $url}else{Write-Host 'A different game build is running. Close the old server window and run this launcher again.'};break} } catch {} }"
dotnet IsleOfSecretsApi.dll --urls "%GAME_URL%"
if errorlevel 1 goto fail
popd
exit /b 0
:fail
echo Extract the entire ZIP. Check the ASP.NET Core 10 x64 runtime and the error above.
echo For a SQL Server connection error, use DEMO-OFFLINE.bat for a separate game.
pause
exit /b 1
