# 📦 Guía para Subir a GitHub

Esta guía te ayudará a preparar y subir el proyecto FlowAI Home a GitHub de forma segura, sin exponer credenciales.

## ✅ Checklist Pre-Commit

Antes de subir a GitHub, verifica:

- [ ] `.gitignore` está configurado correctamente
- [ ] `.env.local` NO está en Git
- [ ] `.env.example` SÍ está en Git (sin credenciales reales)
- [ ] No hay API keys hardcodeadas en el código
- [ ] No hay passwords en el código
- [ ] README.md está actualizado
- [ ] Documentación está completa

## 🔐 Verificación de Seguridad

### Opción 1: Script Automático (Recomendado)

**En Windows (PowerShell):**
```powershell
cd flowai-home
.\scripts\check-secrets.ps1
```

**En Linux/Mac (Bash):**
```bash
cd flowai-home
chmod +x scripts/check-secrets.sh
./scripts/check-secrets.sh
```

### Opción 2: Verificación Manual

```bash
# 1. Verificar que .env.local no esté en Git
git ls-files | grep .env.local
# Debe retornar vacío

# 2. Verificar archivos que se subirán
git status

# 3. Buscar posibles API keys
git grep -i "api_key" -- '*.ts' '*.tsx' '*.js' '*.jsx'
# Solo debe mostrar referencias a process.env

# 4. Buscar posibles passwords
git grep -i "password" -- '*.ts' '*.tsx' '*.js' '*.jsx'
# Solo debe mostrar referencias a process.env
```

## 📝 Pasos para Subir a GitHub

### 1. Crear Repositorio en GitHub

1. Ve a [GitHub](https://github.com)
2. Click en "New repository"
3. Nombre: `flowai-home`
4. Descripción: "Plataforma de streaming personalizada con IA"
5. Visibilidad: Público o Privado (tu elección)
6. **NO** inicialices con README (ya tenemos uno)
7. Click en "Create repository"

### 2. Inicializar Git (si no está inicializado)

```bash
cd flowai-home
git init
```

### 3. Verificar .gitignore

```bash
# Verificar que .gitignore existe y tiene el contenido correcto
cat .gitignore
```

Debe incluir:
```
.env
.env.local
.env*.local
*.env
*credentials*
*secret*
*password*
```

### 4. Agregar Archivos

```bash
# Ver qué archivos se agregarán
git status

# Agregar todos los archivos (excepto los del .gitignore)
git add .

# Verificar que .env.local NO esté incluido
git status | grep .env.local
# Debe estar vacío
```

### 5. Hacer Commit Inicial

```bash
git commit -m "feat: initial commit - FlowAI Home v1.1.0

- Sistema de recomendaciones con IA
- 21 moods organizados en categorías
- 15 canales de TV en vivo
- Pool de 20 imágenes variadas
- Integración con TMDB
- Sistema de categorías de contenido"
```

### 6. Conectar con GitHub

```bash
# Reemplaza 'tu-usuario' con tu usuario de GitHub
git remote add origin https://github.com/tu-usuario/flowai-home.git

# Verificar
git remote -v
```

### 7. Subir a GitHub

```bash
# Primera vez
git branch -M main
git push -u origin main

# Siguientes veces
git push
```

## 🔒 Configurar Secrets en GitHub

Para CI/CD y deployments, configura secrets en GitHub:

1. Ve a tu repositorio en GitHub
2. Settings → Secrets and variables → Actions
3. Click en "New repository secret"
4. Agrega cada variable de entorno:

```
DATABASE_URL
AWS_REGION
AWS_KIRO_ENDPOINT
AWS_KIRO_API_KEY
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
TMDB_API_KEY
FLOW_AUTH_API_KEY
```

## 📋 Archivos Importantes

### ✅ Archivos que DEBEN estar en Git:

```
✅ README.md
✅ .gitignore
✅ .env.example
✅ package.json
✅ package-lock.json
✅ tsconfig.json
✅ next.config.js
✅ tailwind.config.ts
✅ LICENSE
✅ CONTRIBUTING.md
✅ SECURITY.md
✅ QUICKSTART.md
✅ Todos los archivos .ts, .tsx, .js, .jsx
✅ Todos los archivos .md de documentación
```

### ❌ Archivos que NO DEBEN estar en Git:

```
❌ .env
❌ .env.local
❌ .env.production
❌ .env*.local
❌ node_modules/
❌ .next/
❌ TUS_CREDENCIALES_AWS.md
❌ Cualquier archivo con credenciales reales
```

## 🚨 Si Accidentalmente Commiteaste Credenciales

### Opción 1: Antes de Push

```bash
# Deshacer el último commit (mantiene cambios)
git reset --soft HEAD~1

# Remover archivo del staging
git reset HEAD archivo-con-credenciales.env

# Agregar al .gitignore
echo "archivo-con-credenciales.env" >> .gitignore

# Commitear de nuevo
git add .
git commit -m "feat: initial commit"
```

### Opción 2: Después de Push

```bash
# 1. Remover archivo del historial
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch archivo-con-credenciales.env" \
  --prune-empty --tag-name-filter cat -- --all

# 2. Agregar al .gitignore
echo "archivo-con-credenciales.env" >> .gitignore

# 3. Force push
git push origin --force --all

# 4. IMPORTANTE: Rotar todas las credenciales expuestas
# - Cambiar passwords
# - Regenerar API keys
# - Rotar tokens
```

## 📊 Estructura Final en GitHub

```
flowai-home/
├── .github/
│   └── workflows/          # CI/CD (opcional)
├── app/
├── lib/
├── public/
├── scripts/
│   ├── check-secrets.sh
│   └── check-secrets.ps1
├── .gitignore             ✅
├── .env.example           ✅
├── package.json           ✅
├── README.md              ✅
├── LICENSE                ✅
├── CONTRIBUTING.md        ✅
├── SECURITY.md            ✅
├── QUICKSTART.md          ✅
└── [documentación .md]    ✅
```

## 🎯 Después de Subir

### 1. Verificar en GitHub

1. Ve a tu repositorio en GitHub
2. Verifica que NO aparezcan:
   - `.env.local`
   - Archivos con credenciales
   - API keys en el código

### 2. Configurar Branch Protection (Recomendado)

1. Settings → Branches
2. Add rule para `main`
3. Habilitar:
   - Require pull request reviews
   - Require status checks to pass
   - Include administrators

### 3. Agregar Topics

1. En la página principal del repo
2. Click en el ⚙️ junto a "About"
3. Agregar topics:
   - `nextjs`
   - `react`
   - `typescript`
   - `streaming`
   - `ai`
   - `recommendations`
   - `tailwindcss`

### 4. Crear Release

```bash
# Crear tag
git tag -a v1.1.0 -m "Release v1.1.0 - Pool de imágenes variadas"

# Push tag
git push origin v1.1.0
```

Luego en GitHub:
1. Releases → Create a new release
2. Choose tag: v1.1.0
3. Release title: "v1.1.0 - Pool de Imágenes Variadas"
4. Descripción: Copiar de RESUMEN_FINAL_MEJORAS.md
5. Publish release

## 📞 Soporte

Si tienes problemas:

1. Revisa esta guía
2. Ejecuta el script de verificación
3. Consulta [SECURITY.md](flowai-home/SECURITY.md)
4. Abre un issue en GitHub

## ✅ Checklist Final

Antes de hacer público el repositorio:

- [ ] Script de verificación pasa sin errores
- [ ] README.md está completo y actualizado
- [ ] .env.example tiene todas las variables (sin valores reales)
- [ ] Documentación está completa
- [ ] LICENSE está incluido
- [ ] CONTRIBUTING.md está incluido
- [ ] SECURITY.md está incluido
- [ ] No hay TODOs con información sensible
- [ ] No hay comentarios con credenciales
- [ ] Todas las URLs de ejemplo son genéricas

---

**¡Listo para compartir tu proyecto con el mundo!** 🚀✨
