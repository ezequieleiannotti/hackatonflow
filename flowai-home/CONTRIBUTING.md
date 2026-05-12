# Guía de Contribución 🤝

¡Gracias por tu interés en contribuir a FlowAI Home! Este documento te guiará a través del proceso.

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [Cómo Contribuir](#cómo-contribuir)
- [Configuración del Entorno](#configuración-del-entorno)
- [Proceso de Desarrollo](#proceso-de-desarrollo)
- [Estándares de Código](#estándares-de-código)
- [Commits](#commits)
- [Pull Requests](#pull-requests)

## 📜 Código de Conducta

Este proyecto se adhiere a un código de conducta. Al participar, se espera que mantengas este código. Por favor reporta comportamientos inaceptables.

## 🚀 Cómo Contribuir

### Reportar Bugs

Si encuentras un bug:

1. Verifica que no exista un issue similar
2. Crea un nuevo issue con:
   - Descripción clara del problema
   - Pasos para reproducir
   - Comportamiento esperado vs actual
   - Screenshots si aplica
   - Información del entorno (OS, Node version, etc.)

### Sugerir Mejoras

Para sugerir nuevas características:

1. Verifica que no exista una sugerencia similar
2. Crea un issue con:
   - Descripción clara de la funcionalidad
   - Casos de uso
   - Mockups o ejemplos si es posible

### Contribuir Código

1. Fork el repositorio
2. Crea una rama desde `main`
3. Implementa tus cambios
4. Escribe/actualiza tests si aplica
5. Asegúrate que todos los tests pasen
6. Crea un Pull Request

## 🛠️ Configuración del Entorno

### Requisitos

- Node.js 18+
- npm o yarn
- PostgreSQL 14+
- Git

### Setup

```bash
# 1. Fork y clonar
git clone https://github.com/tu-usuario/flowai-home.git
cd flowai-home

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 4. Configurar base de datos
createdb flowai_home
npm run migrate

# 5. Iniciar servidor
npm run dev
```

## 💻 Proceso de Desarrollo

### Estructura de Ramas

- `main` - Rama principal, siempre estable
- `develop` - Rama de desarrollo
- `feature/*` - Nuevas características
- `fix/*` - Correcciones de bugs
- `docs/*` - Cambios en documentación

### Workflow

```bash
# 1. Actualizar main
git checkout main
git pull origin main

# 2. Crear rama
git checkout -b feature/mi-nueva-caracteristica

# 3. Hacer cambios y commits
git add .
git commit -m "feat: descripción del cambio"

# 4. Push a tu fork
git push origin feature/mi-nueva-caracteristica

# 5. Crear Pull Request en GitHub
```

## 📝 Estándares de Código

### TypeScript

- Usa TypeScript estricto
- Define tipos explícitos
- Evita `any` cuando sea posible
- Usa interfaces para objetos complejos

```typescript
// ✅ Bueno
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): User {
  // ...
}

// ❌ Malo
function getUser(id: any): any {
  // ...
}
```

### React

- Usa componentes funcionales
- Usa hooks apropiadamente
- Mantén componentes pequeños y enfocados
- Extrae lógica compleja a custom hooks

```typescript
// ✅ Bueno
export default function UserCard({ user }: { user: User }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div onClick={() => setIsExpanded(!isExpanded)}>
      {/* ... */}
    </div>
  );
}

// ❌ Malo
export default function UserCard(props: any) {
  // Lógica compleja mezclada con UI
}
```

### Estilos

- Usa Tailwind CSS
- Sigue el sistema de diseño existente
- Usa clases utilitarias
- Evita CSS inline cuando sea posible

```tsx
// ✅ Bueno
<div className="flex items-center gap-4 p-4 rounded-lg bg-gray-100">
  {/* ... */}
</div>

// ❌ Malo
<div style={{ display: 'flex', padding: '16px' }}>
  {/* ... */}
</div>
```

### Naming Conventions

- **Archivos**: `kebab-case.ts`
- **Componentes**: `PascalCase.tsx`
- **Funciones**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE`
- **Interfaces**: `PascalCase` (sin prefijo I)

```typescript
// ✅ Bueno
const MAX_RETRIES = 3;
interface UserProfile { }
function getUserById() { }

// ❌ Malo
const maxRetries = 3;
interface IUserProfile { }
function GetUserById() { }
```

## 📦 Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

### Formato

```
<tipo>(<scope>): <descripción>

[cuerpo opcional]

[footer opcional]
```

### Tipos

- `feat`: Nueva característica
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Cambios de formato (no afectan código)
- `refactor`: Refactorización de código
- `perf`: Mejoras de performance
- `test`: Agregar o modificar tests
- `chore`: Cambios en build, CI, etc.

### Ejemplos

```bash
# Nueva característica
git commit -m "feat(moods): agregar mood de deportes"

# Corrección de bug
git commit -m "fix(images): corregir carga de imágenes en Safari"

# Documentación
git commit -m "docs(readme): actualizar instrucciones de instalación"

# Refactorización
git commit -m "refactor(api): simplificar lógica de recomendaciones"
```

## 🔄 Pull Requests

### Antes de Crear un PR

- [ ] El código compila sin errores
- [ ] Todos los tests pasan
- [ ] El código sigue los estándares
- [ ] La documentación está actualizada
- [ ] Los commits siguen el formato convencional

### Template de PR

```markdown
## Descripción
Breve descripción de los cambios

## Tipo de Cambio
- [ ] Bug fix
- [ ] Nueva característica
- [ ] Breaking change
- [ ] Documentación

## ¿Cómo se ha probado?
Describe las pruebas realizadas

## Checklist
- [ ] Mi código sigue los estándares del proyecto
- [ ] He realizado una auto-revisión
- [ ] He comentado código complejo
- [ ] He actualizado la documentación
- [ ] Mis cambios no generan nuevos warnings
- [ ] He agregado tests que prueban mi fix/feature
- [ ] Tests nuevos y existentes pasan localmente
```

### Proceso de Revisión

1. Crea el PR con descripción clara
2. Espera revisión de maintainers
3. Responde a comentarios y realiza cambios
4. Una vez aprobado, será merged

## 🧪 Testing

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Tests en watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

### Escribir Tests

```typescript
import { render, screen } from '@testing-library/react';
import UserCard from './UserCard';

describe('UserCard', () => {
  it('renders user name', () => {
    const user = { id: '1', name: 'John Doe', email: 'john@example.com' };
    render(<UserCard user={user} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });
});
```

## 📚 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## ❓ Preguntas

Si tienes preguntas:

1. Revisa la documentación existente
2. Busca en issues cerrados
3. Crea un nuevo issue con la etiqueta `question`

## 🎉 ¡Gracias!

Tu contribución hace que FlowAI Home sea mejor para todos. ¡Gracias por tu tiempo y esfuerzo!
