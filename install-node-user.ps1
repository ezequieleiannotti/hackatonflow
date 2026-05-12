# Script de instalación de Node.js para usuario sin permisos de admin
# Versión: 1.0

$ErrorActionPreference = "Stop"

Write-Host "=== Instalador de Node.js (Sin Admin) ===" -ForegroundColor Cyan
Write-Host ""

# Configuración
$nodeVersion = "20.11.0"
$userHome = $env:USERPROFILE
$nodeDir = Join-Path $userHome "nodejs"
$nodeUrl = "https://nodejs.org/dist/v$nodeVersion/node-v$nodeVersion-win-x64.zip"
$zipFile = Join-Path $env:TEMP "nodejs.zip"

Write-Host "Directorio de instalación: $nodeDir" -ForegroundColor Yellow
Write-Host "Versión de Node.js: $nodeVersion" -ForegroundColor Yellow
Write-Host ""

# Paso 1: Descargar Node.js
Write-Host "[1/4] Descargando Node.js..." -ForegroundColor Green
try {
    $webClient = New-Object System.Net.WebClient
    $webClient.DownloadFile($nodeUrl, $zipFile)
    Write-Host "✓ Descarga completada" -ForegroundColor Green
} catch {
    Write-Host "✗ Error al descargar: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Intenta descargar manualmente desde:" -ForegroundColor Yellow
    Write-Host $nodeUrl
    exit 1
}

# Paso 2: Extraer archivo
Write-Host "[2/4] Extrayendo archivos..." -ForegroundColor Green
try {
    if (Test-Path $nodeDir) {
        Remove-Item -Path $nodeDir -Recurse -Force
    }
    
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($zipFile, $env:TEMP)
    
    $extractedDir = Join-Path $env:TEMP "node-v$nodeVersion-win-x64"
    Move-Item -Path $extractedDir -Destination $nodeDir -Force
    
    Write-Host "✓ Extracción completada" -ForegroundColor Green
} catch {
    Write-Host "✗ Error al extraer: $_" -ForegroundColor Red
    exit 1
}

# Paso 3: Configurar PATH
Write-Host "[3/4] Configurando PATH..." -ForegroundColor Green
try {
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    
    if ($userPath -notlike "*$nodeDir*") {
        $newPath = "$nodeDir;$userPath"
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "✓ PATH actualizado" -ForegroundColor Green
    } else {
        Write-Host "✓ PATH ya estaba configurado" -ForegroundColor Green
    }
    
    $env:Path = "$nodeDir;$env:Path"
} catch {
    Write-Host "✗ Error al configurar PATH: $_" -ForegroundColor Red
    Write-Host "Tendrás que agregarlo manualmente" -ForegroundColor Yellow
}

# Paso 4: Limpiar archivos temporales
Write-Host "[4/4] Limpiando archivos temporales..." -ForegroundColor Green
if (Test-Path $zipFile) {
    Remove-Item -Path $zipFile -Force -ErrorAction SilentlyContinue
}
Write-Host "✓ Limpieza completada" -ForegroundColor Green

Write-Host ""
Write-Host "=== Instalación Completada ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Verifica la instalación ejecutando:" -ForegroundColor Yellow
Write-Host "  node --version" -ForegroundColor White
Write-Host "  npm --version" -ForegroundColor White
Write-Host ""
Write-Host "Si los comandos no funcionan:" -ForegroundColor Yellow
Write-Host "1. Cierra y vuelve a abrir PowerShell" -ForegroundColor White
Write-Host "2. O ejecuta: " -ForegroundColor White
Write-Host "   `$env:Path = `"$nodeDir;`$env:Path`"" -ForegroundColor Cyan
Write-Host ""

# Verificar instalación
Write-Host "Verificando instalación..." -ForegroundColor Green
$nodeExe = Join-Path $nodeDir "node.exe"
if (Test-Path $nodeExe) {
    try {
        $version = & $nodeExe --version
        Write-Host "✓ Node.js $version instalado correctamente" -ForegroundColor Green
    } catch {
        Write-Host "Reinicia PowerShell para usar Node.js" -ForegroundColor Yellow
    }
}
