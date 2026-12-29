@echo off
setlocal
pushd "%~dp0" || exit /b 1
call npm.cmd ci || goto fail
call npm.cmd run build || goto fail
if exist backend\wwwroot rmdir /s /q backend\wwwroot
xcopy dist backend\wwwroot\ /E /I /Y >nul || goto fail
dotnet publish backend\IsleOfSecretsApi.csproj -c Release -r win-x64 --self-contained false -o runtime || goto fail
echo Rebuilt. Run START-GAME.bat.
pause
exit /b 0
:fail
echo Rebuild failed. See the error above.
pause
exit /b 1
