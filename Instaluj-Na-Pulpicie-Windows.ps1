# Skrypt pomocniczy Windows: tworzy skrót widżetu „Mori – Twój Azyl” na Pulpicie
# oraz opcjonalnie ustawia panoramiczną tapetę HD Mori na pulpicie Windows.

$ErrorActionPreference = 'Stop'
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LauncherBat = Join-Path $ProjectDir 'Wyciagnij-Mori-Na-Pulpit.bat'
$WallpaperJpg = Join-Path $ProjectDir 'assets\tapeta-pulpit-mori.jpg'
$DesktopDir = [Environment]::GetFolderPath('Desktop')
$ShortcutPath = Join-Path $DesktopDir 'Mori – Twój Azyl.lnk'

# 1. Utwórz skrót na Pulpicie Windows
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $LauncherBat
$Shortcut.WorkingDirectory = $ProjectDir
$Shortcut.WindowStyle = 7 # Zminimalizowane okno pomocnicze cmd
$Shortcut.Description = 'Wyciągnij żywego Duszka Mchu i Światła (Mori) na pulpit'
$Shortcut.Save()

Write-Host "[OK] Utworzono skrót na Pulpicie: $ShortcutPath" -ForegroundColor Green

# 2. Zapytaj o ustawienie tapety HD Mori na pulpicie Windows
if (Test-Path $WallpaperJpg) {
    $ans = Read-Host "Czy ustawić teraz artystyczną tapetę HD Mori na pulpicie Windows? (T/N)"
    if ($ans -match '^[TtYy]') {
        Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class AzylWallpaper {
    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int SystemParametersInfo(int uAction, int uParam, string lpvParam, int fuWinIni);
}
"@
        [AzylWallpaper]::SystemParametersInfo(0x0014, 0, $WallpaperJpg, 0x01 -bor 0x02) | Out-Null
        Write-Host "[OK] Ustawiono tapetę Mori na pulpicie Windows." -ForegroundColor Green
    }
}
