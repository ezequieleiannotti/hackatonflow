#!/bin/bash

# Script para verificar que no haya secretos/credenciales en el código
# Ejecutar antes de hacer commit

echo "🔍 Verificando secretos y credenciales..."

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador de problemas
ISSUES=0

# Verificar archivos .env
echo ""
echo "📁 Verificando archivos .env..."
if git ls-files | grep -E "\.env$|\.env\.local$|\.env\.production$" > /dev/null; then
    echo -e "${RED}❌ ERROR: Archivos .env encontrados en Git${NC}"
    git ls-files | grep -E "\.env$|\.env\.local$|\.env\.production$"
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No hay archivos .env en Git${NC}"
fi

# Verificar API keys en código
echo ""
echo "🔑 Verificando API keys en código..."
if git grep -E "api[_-]?key.*=.*['\"][a-zA-Z0-9]{20,}['\"]" -- '*.ts' '*.tsx' '*.js' '*.jsx' > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: Posibles API keys encontradas en código${NC}"
    git grep -n -E "api[_-]?key.*=.*['\"][a-zA-Z0-9]{20,}['\"]" -- '*.ts' '*.tsx' '*.js' '*.jsx'
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No se encontraron API keys hardcodeadas${NC}"
fi

# Verificar passwords en código
echo ""
echo "🔒 Verificando passwords en código..."
if git grep -E "password.*=.*['\"][^'\"]{8,}['\"]" -- '*.ts' '*.tsx' '*.js' '*.jsx' > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: Posibles passwords encontradas en código${NC}"
    git grep -n -E "password.*=.*['\"][^'\"]{8,}['\"]" -- '*.ts' '*.tsx' '*.js' '*.jsx'
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No se encontraron passwords hardcodeadas${NC}"
fi

# Verificar AWS credentials
echo ""
echo "☁️ Verificar credenciales AWS..."
if git grep -E "AKIA[0-9A-Z]{16}" > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: AWS Access Key ID encontrada${NC}"
    git grep -n -E "AKIA[0-9A-Z]{16}"
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No se encontraron AWS Access Keys${NC}"
fi

# Verificar tokens JWT
echo ""
echo "🎫 Verificando tokens JWT..."
if git grep -E "eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}" > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: Posibles JWT tokens encontrados${NC}"
    git grep -n -E "eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}"
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No se encontraron JWT tokens${NC}"
fi

# Verificar URLs de conexión a DB
echo ""
echo "🗄️ Verificando URLs de base de datos..."
if git grep -E "postgresql://[^@]+:[^@]+@" -- '*.ts' '*.tsx' '*.js' '*.jsx' > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️ ADVERTENCIA: URLs de DB con credenciales encontradas${NC}"
    git grep -n -E "postgresql://[^@]+:[^@]+@" -- '*.ts' '*.tsx' '*.js' '*.jsx'
    echo -e "${YELLOW}Verifica que sean ejemplos o variables de entorno${NC}"
fi

# Verificar archivos de credenciales
echo ""
echo "📄 Verificando archivos de credenciales..."
if git ls-files | grep -iE "credential|secret|password|private.*key" > /dev/null; then
    echo -e "${RED}❌ ERROR: Archivos de credenciales encontrados${NC}"
    git ls-files | grep -iE "credential|secret|password|private.*key"
    ISSUES=$((ISSUES + 1))
else
    echo -e "${GREEN}✅ No hay archivos de credenciales en Git${NC}"
fi

# Resultado final
echo ""
echo "================================"
if [ $ISSUES -eq 0 ]; then
    echo -e "${GREEN}✅ ¡Todo limpio! Seguro para commitear${NC}"
    exit 0
else
    echo -e "${RED}❌ Se encontraron $ISSUES problema(s)${NC}"
    echo -e "${RED}Por favor corrige los problemas antes de commitear${NC}"
    exit 1
fi
