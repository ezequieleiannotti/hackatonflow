# Instalador de Node.js sin permisos de admin

$nodeVersion = "20.11.0"
$nodeDir = Join-Path $env:USERPROFILE "nodejs"
$nodeUrl = "https://nodejs.org/dist/v$nodeVersion/node-v$nodeVersion-win-x64.zip"
$zipFile = Join-Path $env:USERPROFILE "Downloads\nodejs.zip"

Write-Host "Instalando Node.js $nodeVersion" -ForegroundColor Cyan
Write-Host "Destino: $nodeDir" -ForegroundColor Yellow

# Descargar
Write-Host "Descargando..." -ForegroundColor Green
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri $nodeUrl -OutFile $zipFile
Write-Host "Descarga OK" -ForegroundColor Green

# Limpiar destino
if (Test-Path $nodeDir) {
    Remove-Item -Path $nodeDir -Recurse -Force
}
New-Item -ItemType Directory -Path $nodeDir -Force | Out-Null

# Extraer
Write-Host "Extrayendo..." -ForegroundColor Green
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($zipFile)

foreach ($entry in $zip.Entries) {
    $dest = Join-Path $nodeDir ($entry.FullName -replace "^node-v$nodeVersion-win-x64/", "")
    
    if ($entry.Name -eq "") {
        New-Item -ItemType Directory -Path $dest -Force | Out-Null
    } else {
        $destDir = Split-Path $dest -Parent
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        }
        [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dest, $true)
    }
}
$zip.Dispose()
Write-Host "Extraccion OK" -ForegroundColor Green

# Configurar PATH
Write-Host "Configurando PATH..." -ForegroundColor Green
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($userPath -notlike "*$nodeDir*") {
    $newPath = "$nodeDir;$userPath"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
}
$env:Path = "$nodeDir;$env:Path"
Write-Host "PATH OK" -ForegroundColor Green

# Limpiar
Remove-Item -Path $zipFile -Force -ErrorAction SilentlyContinue

# Verificar
Write-Host ""
$nodeExe = Join-Path $nodeDir "node.exe"
if (Test-Path $nodeExe) {
    $v = & $nodeExe --version
    Write-Host "Node.js $v instalado correctamente!" -ForegroundColor Green
    Write-Host "Ejecuta: node --version" -ForegroundColor Cyan
}
