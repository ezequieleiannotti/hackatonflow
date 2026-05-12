# Política de Seguridad 🔐

## Versiones Soportadas

Actualmente damos soporte de seguridad a las siguientes versiones:

| Versión | Soportada          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reportar una Vulnerabilidad

La seguridad de FlowAI Home es una prioridad. Si descubres una vulnerabilidad de seguridad, por favor repórtala de manera responsable.

### Proceso de Reporte

1. **NO** abras un issue público
2. Envía un email a: security@flowai.com (o el email del maintainer)
3. Incluye:
   - Descripción detallada de la vulnerabilidad
   - Pasos para reproducir
   - Impacto potencial
   - Sugerencias de solución (si las tienes)

### Qué Esperar

- **Confirmación**: Responderemos en 48 horas
- **Evaluación**: Evaluaremos la vulnerabilidad en 7 días
- **Solución**: Trabajaremos en un fix y te mantendremos informado
- **Divulgación**: Coordinaremos la divulgación pública contigo

## Mejores Prácticas de Seguridad

### Variables de Entorno

**NUNCA** commitees archivos con credenciales:

```bash
# ❌ NUNCA hagas esto
git add .env.local
git commit -m "add env file"

# ✅ Usa .env.example en su lugar
git add .env.example
```

### Archivos Sensibles

Los siguientes archivos están excluidos de Git:

- `.env`
- `.env.local`
- `.env*.local`
- Cualquier archivo con `credentials`, `secret`, o `password` en el nombre

### API Keys

- Usa variables de entorno para todas las API keys
- Rota las keys regularmente
- Usa diferentes keys para desarrollo y producción
- Nunca expongas keys en el código del cliente

```typescript
// ✅ Bueno - Server-side
const apiKey = process.env.TMDB_API_KEY;

// ❌ Malo - Client-side
const apiKey = "tu-api-key-aqui";
```

### Base de Datos

- Usa conexiones SSL en producción
- Implementa rate limiting
- Valida y sanitiza todas las entradas
- Usa prepared statements para prevenir SQL injection

```typescript
// ✅ Bueno
const result = await db.query(
  'SELECT * FROM users WHERE id = $1',
  [userId]
);

// ❌ Malo
const result = await db.query(
  `SELECT * FROM users WHERE id = ${userId}`
);
```

### Autenticación

- Usa tokens JWT con expiración
- Implementa refresh tokens
- Valida tokens en cada request
- Usa HTTPS en producción

### Dependencias

Mantén las dependencias actualizadas:

```bash
# Verificar vulnerabilidades
npm audit

# Actualizar dependencias
npm update

# Actualizar dependencias con vulnerabilidades
npm audit fix
```

## Configuración de Seguridad

### Headers de Seguridad

Configurados en `next.config.js`:

```javascript
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ];
  }
};
```

### CORS

Configurado para permitir solo orígenes confiables:

```typescript
const allowedOrigins = [
  'https://flow.com.ar',
  'https://www.flow.com.ar'
];
```

### Rate Limiting

Implementado en API routes:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de requests
});
```

## Checklist de Seguridad

Antes de hacer deploy a producción:

- [ ] Todas las variables de entorno están configuradas
- [ ] Las API keys son diferentes a las de desarrollo
- [ ] HTTPS está habilitado
- [ ] Los headers de seguridad están configurados
- [ ] Rate limiting está implementado
- [ ] Las dependencias están actualizadas
- [ ] No hay credenciales en el código
- [ ] Los logs no exponen información sensible
- [ ] La base de datos usa SSL
- [ ] Los backups están configurados

## Recursos

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

## Contacto

Para reportes de seguridad: security@flowai.com

Para otras consultas: support@flowai.com

---

Última actualización: 2026-05-12
