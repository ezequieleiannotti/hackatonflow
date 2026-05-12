# Instalador simple de Node.js sin permisos de admin

$nodeVersion = "20.11.0"
$nodeDir = Join-Path $env:USERPROFILE "nodejs"
$nodeUrl = "https://nodejs.org/dist/v$nodeVersion/node-v$nodeVersion-win-x64.zip"
$zipFile = Join-Path $env:TEMP "nodejs.zip"

Write-Host "Instalando Node.js $nodeVersion en $nodeDir" -ForegroundColor Cyan

# Descargar
Write-Host "Descargando..." -ForegroundColor Yellow
$webClient = New-Object System.Net.WebClient
$webClient.DownloadFile($nodeUrl, $zipFile)
Write-Host "Descarga completada" -ForegroundColor Green

# Extraer
Write-Host "Extrayendo..." -ForegroundColor Yellow
if (Test-Path $nodeDir) {
    Remove-Item -Path $nodeDir -Recurse -Force
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::ExtractToDirectory($zipFile, $env:TEMP)

$extractedDir = Join-Path $env:TEMP "node-v$nodeVersion-win-x64"
Move-Item -Path $extractedDir -Destination $nodeDir -Force
Write-Host "Extracción completada" -ForegroundColor Green

# Configurar PATH
Write-Host "Configurando PATH..." -ForegroundColor Yellow
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($userPath -notlike "*$nodeDir*") {
    $newPath = "$nodeDir;$userPath"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
}
$env:Path = "$nodeDir;$env:Path"
Write-Host "PATH configurado" -ForegroundColor Green

# Limpiar
Remove-Item -Path $zipFile -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "Instalación completada!" -ForegroundColor Green
Write-Host "Ejecuta: node --version" -ForegroundColor Cyan
Write-Host ""
Write-Host "Si no funciona, cierra y vuelve a abrir PowerShell" -ForegroundColor Yellow
