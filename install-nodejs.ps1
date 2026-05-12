# Script para instalar Node.js sin permisos de administrador
# Instala Node.js en la carpeta del usuario

$nodeVersion = "v20.11.0"
$nodeDir = "$env:USERPROFILE\nodejs"
$nodeUrl = "https://nodejs.org/dist/$nodeVersion/node-$nodeVersion-win-x64.zip"
$zipFile = "$env:TEMP\nodejs.zip"

Write-Host "=== Instalando Node.js $nodeVersion ===" -ForegroundColor Green
Write-Host "Directorio de instalación: $nodeDir" -ForegroundColor Cyan

# Crear directorio si no existe
if (-not (Test-Path $nodeDir)) {
    New-Item -ItemType Directory -Path $nodeDir -Force | Out-Null
}

# Descargar Node.js
Write-Host "`nDescargando Node.js..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri $nodeUrl -OutFile $zipFile -UseBasicParsing
    Write-Host "✓ Descarga completada" -ForegroundColor Green
} catch {
    Write-Host "✗ Error al descargar Node.js: $_" -ForegroundColor Red
    exit 1
}

# Extraer ZIP
Write-Host "`nExtrayendo archivos..." -ForegroundColor Yellow
try {
    Expand-Archive -Path $zipFile -DestinationPath $env:TEMP -Force
    
    # Mover archivos a la carpeta nodejs
    $extractedFolder = "$env:TEMP\node-$nodeVersion-win-x64"
    Copy-Item -Path "$extractedFolder\*" -Destination $nodeDir -Recurse -Force
    
    # Limpiar archivos temporales
    Remove-Item $zipFile -Force
    Remove-Item $extractedFolder -Recurse -Force
    
    Write-Host "✓ Extracción completada" -ForegroundColor Green
} catch {
    Write-Host "✗ Error al extraer archivos: $_" -ForegroundColor Red
    exit 1
}

# Agregar al PATH del usuario
Write-Host "`nConfigurando PATH..." -ForegroundColor Yellow
try {
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    
    if ($userPath -notlike "*$nodeDir*") {
        $newPath = "$nodeDir;$userPath"
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        
        # Actualizar PATH en la sesión actual
        $env:Path = "$nodeDir;$env:Path"
        
        Write-Host "✓ PATH actualizado" -ForegroundColor Green
    } else {
        Write-Host "✓ PATH ya estaba configurado" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Error al configurar PATH: $_" -ForegroundColor Red
    Write-Host "Agrega manualmente esta ruta al PATH: $nodeDir" -ForegroundColor Yellow
}

# Verificar instalación
Write-Host "`n=== Verificando instalación ===" -ForegroundColor Green
try {
    $nodeVersionOutput = & "$nodeDir\node.exe" --version
    $npmVersionOutput = & "$nodeDir\npm.cmd" --version
    
    Write-Host "✓ Node.js instalado: $nodeVersionOutput" -ForegroundColor Green
    Write-Host "✓ npm instalado: $npmVersionOutput" -ForegroundColor Green
    
    Write-Host "`n=== Instalación completada exitosamente ===" -ForegroundColor Green
    Write-Host "`nPara usar Node.js:" -ForegroundColor Cyan
    Write-Host "  1. Cierra y vuelve a abrir PowerShell/Terminal" -ForegroundColor White
    Write-Host "  2. Ejecuta: node --version" -ForegroundColor White
    Write-Host "  3. Ejecuta: npm --version" -ForegroundColor White
    
    Write-Host "`nSi no funciona, agrega manualmente al PATH:" -ForegroundColor Yellow
    Write-Host "  $nodeDir" -ForegroundColor White
    
} catch {
    Write-Host "✗ Error al verificar instalación: $_" -ForegroundColor Red
    Write-Host "Intenta ejecutar manualmente: $nodeDir\node.exe --version" -ForegroundColor Yellow
}
