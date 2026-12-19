<# : Byte City - The Glitch Protocol - Windows setup
@echo off
title Byte City - setup
powershell -NoProfile -ExecutionPolicy Bypass -Command "$SetupFile='%~f0'; iex ([IO.File]::ReadAllText($SetupFile))"
if errorlevel 1 pause
exit /b
#>
# Double-click to install - no administrator rights needed. (The lines above run this file's PowerShell; the rest is PowerShell.)
$ErrorActionPreference = 'Stop'
$Site = 'https://popcorn483.github.io/GlitchProtocol/'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }
try { [Net.WebRequest]::DefaultWebProxy.Credentials = [Net.CredentialCache]::DefaultNetworkCredentials } catch { }
try { $Host.UI.RawUI.WindowTitle = 'Byte City - The Glitch Protocol: setup' } catch { }
Write-Host ''
Write-Host '  BYTE CITY' -ForegroundColor Cyan
Write-Host '  The Glitch Protocol - Windows edition' -ForegroundColor Magenta
Write-Host ''
# where: the network home drive N: when there is one (the game, its saves and its shortcuts then follow you to any school computer),
# otherwise this computer
if (Test-Path 'N:\') { $Dir = 'N:\GlitchProtocol'; $Why = 'your network drive, so it follows you to any school computer' }
else { $Dir = Join-Path $env:LOCALAPPDATA 'ByteCity\GlitchProtocol'; $Why = 'this computer' }
Write-Host ('  Installing to ' + $Dir)
Write-Host ('  (' + $Why + ')')
Write-Host ''
try {
  [void][IO.Directory]::CreateDirectory((Join-Path $Dir 'install'))
  $Launcher = Join-Path $Dir 'install\launcher.ps1'
  $wc = New-Object Net.WebClient; $wc.Headers['User-Agent'] = 'ByteCity-Setup/1'
  $wc.DownloadFile($Site + 'install/launcher.ps1?t=' + [DateTime]::UtcNow.Ticks, $Launcher)
  # a way in from the folder itself, on any computer: Play Byte City.cmd
  $Play = "@echo off`r`nstart `"`" powershell -NoProfile -WindowStyle Hidden -Command `"`$GP='%~dp0'; iex ([IO.File]::ReadAllText(`$GP + 'install\launcher.ps1'))`"`r`n"
  [IO.File]::WriteAllText((Join-Path $Dir 'Play Byte City.cmd'), $Play)
} catch {
  Write-Host ('  Setup could not reach the game online: ' + $_.Exception.Message) -ForegroundColor Red
  Write-Host '  Check the internet connection and run Setup again.'
  exit 1
}
Write-Host '  Downloading the game - a Byte City window shows how far it has got.' -ForegroundColor Green
Write-Host '  Shortcuts go on the Start menu and the desktop, and the game opens when it is ready.'
$Cmd = "`$GP='" + $Dir + "'; iex ([IO.File]::ReadAllText('" + $Launcher + "'))"
Start-Process -FilePath (Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe') -ArgumentList @('-NoProfile', '-WindowStyle', 'Hidden', '-Command', ('"' + $Cmd + '"'))
Start-Sleep -Seconds 6
