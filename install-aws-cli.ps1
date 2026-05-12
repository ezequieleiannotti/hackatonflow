# Script para instalar AWS CLI en Windows sin permisos de admin

$ErrorActionPreference = "Stop"

Write-Host "🔧 Instalando AWS CLI..." -ForegroundColor Cyan
Write-Host ""

# Configuración
$awsCliUrl = "https://awscli.amazonaws.com/AWSCLIV2.msi"
$installerPath = Join-Path $env:TEMP "AWSCLIV2.msi"
$installDir = Join-Path $env:USERPROFILE "aws-cli"

Write-Host "📥 Descargando AWS CLI..." -ForegroundColor Green
try {
    $webClient = New-Object System.Net.WebClient
    $webClient.DownloadFile($awsCliUrl, $installerPath)
    Write-Host "✅ Descarga completada" -ForegroundColor Green
} catch {
    Write-Host "❌ Error al descargar: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Descarga manualmente desde:" -ForegroundColor Yellow
    Write-Host "https://awscli.amazonaws.com/AWSCLIV2.msi" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "📦 Instalando AWS CLI..." -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  Se abrirá el instalador de Windows." -ForegroundColor Yellow
Write-Host "   Sigue las instrucciones del instalador." -ForegroundColor Yellow
Write-Host ""

# Ejecutar instalador
Start-Process msiexec.exe -ArgumentList "/i `"$installerPath`" /qn" -Wait -NoNewWindow

Write-Host ""
Write-Host "✅ Instalación completada" -ForegroundColor Green
Write-Host ""
Write-Host "🔄 Actualizando PATH..." -ForegroundColor Green

# Agregar al PATH
$awsPath = "C:\Program Files\Amazon\AWSCLIV2"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")

if ($userPath -notlike "*$awsPath*") {
    $newPath = "$awsPath;$userPath"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    Write-Host "✅ PATH actualizado" -ForegroundColor Green
} else {
    Write-Host "✅ PATH ya estaba configurado" -ForegroundColor Green
}

# Actualizar PATH en la sesión actual
$env:Path = "$awsPath;$env:Path"

Write-Host ""
Write-Host "✅ AWS CLI instalado correctamente" -ForegroundColor Green
Write-Host ""
Write-Host "Verifica la instalación ejecutando:" -ForegroundColor Yellow
Write-Host "  aws --version" -ForegroundColor Cyan
Write-Host ""
Write-Host "Si el comando no funciona, cierra y vuelve a abrir PowerShell" -ForegroundColor Yellow
Write-Host ""

# Limpiar
Remove-Item -Path $installerPath -Force -ErrorAction SilentlyContinue
