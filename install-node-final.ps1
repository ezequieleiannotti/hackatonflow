# Instalador de Node.js - Versión Final
$ErrorActionPreference = "Continue"

Write-Host "=== Instalando Node.js 20.11.0 ===" -ForegroundColor Cyan
Write-Host ""

$nodeVersion = "20.11.0"
$nodeDir = "C:\Users\u632681\nodejs"
$nodeUrl = "https://nodejs.org/dist/v$nodeVersion/node-v$nodeVersion-win-x64.zip"
$zipFile = "$env:TEMP\nodejs.zip"

# Limpiar instalación anterior
Write-Host "Limpiando instalación anterior..." -ForegroundColor Yellow
if (Test-Path $nodeDir) {
    Remove-Item -Path $nodeDir -Recurse -Force -ErrorAction SilentlyContinue
}

# Descargar
Write-Host "Descargando Node.js..." -ForegroundColor Green
Invoke-WebRequest -Uri $nodeUrl -OutFile $zipFile -UseBasicParsing
Write-Host "Descarga completada" -ForegroundColor Green

# Extraer
Write-Host "Extrayendo archivos..." -ForegroundColor Green
Expand-Archive -Path $zipFile -DestinationPath $env:TEMP -Force

# Mover a ubicación final
$extractedDir = "$env:TEMP\node-v$nodeVersion-win-x64"
Move-Item -Path $extractedDir -Destination $nodeDir -Force
Write-Host "Archivos extraídos" -ForegroundColor Green

# Configurar PATH
Write-Host "Configurando PATH..." -ForegroundColor Green
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$pathArray = $userPath -split ";"
$pathArray = $pathArray | Where-Object { $_ -notlike "*nodejs*" }
$newPath = ($pathArray + $nodeDir) -join ";"
[Environment]::SetEnvironmentVariable("Path", $newPath, "User")
$env:Path = "$nodeDir;$env:Path"
Write-Host "PATH configurado" -ForegroundColor Green

# Limpiar
Remove-Item -Path $zipFile -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "=== Instalación Completada ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Verificando instalación..." -ForegroundColor Yellow
& "$nodeDir\node.exe" --version
& "$nodeDir\npm.cmd" --version
Write-Host ""
Write-Host "Node.js instalado correctamente" -ForegroundColor Green
Write-Host ""
Write-Host "Ahora puedes ejecutar:" -ForegroundColor Cyan
Write-Host "  cd flowai-home" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
