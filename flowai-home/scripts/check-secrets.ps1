# Script para verificar que no haya secretos/credenciales en el código
# Ejecutar antes de hacer commit en Windows

Write-Host "🔍 Verificando secretos y credenciales..." -ForegroundColor Cyan
Write-Host ""

$issues = 0

# Verificar archivos .env
Write-Host "📁 Verificando archivos .env..." -ForegroundColor Yellow
$envFiles = git ls-files | Select-String -Pattern "\.env$|\.env\.local$|\.env\.production$"
if ($envFiles) {
    Write-Host "❌ ERROR: Archivos .env encontrados en Git" -ForegroundColor Red
    $envFiles
    $issues++
} else {
    Write-Host "✅ No hay archivos .env en Git" -ForegroundColor Green
}

# Verificar archivos de credenciales
Write-Host ""
Write-Host "📄 Verificando archivos de credenciales..." -ForegroundColor Yellow
$credFiles = git ls-files | Select-String -Pattern "credential|secret|password|TUS_CREDENCIALES" -CaseSensitive:$false
if ($credFiles) {
    Write-Host "❌ ERROR: Archivos de credenciales encontrados" -ForegroundColor Red
    $credFiles
    $issues++
} else {
    Write-Host "✅ No hay archivos de credenciales en Git" -ForegroundColor Green
}

# Verificar que .env.example existe
Write-Host ""
Write-Host "📝 Verificando .env.example..." -ForegroundColor Yellow
if (Test-Path ".env.example") {
    Write-Host "✅ .env.example existe" -ForegroundColor Green
} else {
    Write-Host "⚠️ ADVERTENCIA: .env.example no encontrado" -ForegroundColor Yellow
}

# Verificar que .gitignore existe
Write-Host ""
Write-Host "🚫 Verificando .gitignore..." -ForegroundColor Yellow
if (Test-Path ".gitignore") {
    Write-Host "✅ .gitignore existe" -ForegroundColor Green
    
    # Verificar contenido del .gitignore
    $gitignoreContent = Get-Content ".gitignore" -Raw
    if ($gitignoreContent -match "\.env") {
        Write-Host "✅ .gitignore incluye archivos .env" -ForegroundColor Green
    } else {
        Write-Host "⚠️ ADVERTENCIA: .gitignore no incluye .env" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ ERROR: .gitignore no encontrado" -ForegroundColor Red
    $issues++
}

# Verificar README
Write-Host ""
Write-Host "📖 Verificando README.md..." -ForegroundColor Yellow
if (Test-Path "README.md") {
    Write-Host "✅ README.md existe" -ForegroundColor Green
} else {
    Write-Host "⚠️ ADVERTENCIA: README.md no encontrado" -ForegroundColor Yellow
}

# Verificar LICENSE
Write-Host ""
Write-Host "📄 Verificando LICENSE..." -ForegroundColor Yellow
if (Test-Path "LICENSE") {
    Write-Host "✅ LICENSE existe" -ForegroundColor Green
} else {
    Write-Host "⚠️ ADVERTENCIA: LICENSE no encontrado" -ForegroundColor Yellow
}

# Resultado final
Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
if ($issues -eq 0) {
    Write-Host "✅ ¡Todo limpio! Seguro para commitear" -ForegroundColor Green
    Write-Host ""
    Write-Host "Próximos pasos:" -ForegroundColor Cyan
    Write-Host "1. git add ." -ForegroundColor White
    Write-Host "2. git commit -m 'feat: initial commit'" -ForegroundColor White
    Write-Host "3. git remote add origin https://github.com/tu-usuario/flowai-home.git" -ForegroundColor White
    Write-Host "4. git push -u origin main" -ForegroundColor White
    exit 0
} else {
    Write-Host "❌ Se encontraron $issues problema(s)" -ForegroundColor Red
    Write-Host "Por favor corrige los problemas antes de commitear" -ForegroundColor Red
    exit 1
}
