# Ziba Nails

Sistema de gestión de turnos para estudio de uñas y pestañas con diseño beauty premium.

## Características

- **Landing page** con diseño beauty premium
- **Sistema de turnos** con wizard de 4 pasos
- **Panel de administración** protegido con JWT
- **Validación de datos** con Zod
- **Integración WhatsApp** con links dinámicos
- **Base de datos** PostgreSQL con Drizzle ORM

## Tecnologías

- Next.js 14 con App Router
- TypeScript
- Tailwind CSS
- PostgreSQL (Neon)
- Drizzle ORM
- JWT + bcrypt para autenticación
- Zod para validación

## Configuración

1. Clonar el repositorio
2. Instalar dependencias: `npm install`
3. Copiar `.env.local.example` a `.env.local` y configurar variables
4. Crear base de datos en Neon
5. Ejecutar migraciones: `npm run db:migrate`
6. Iniciar servidor: `npm run dev`

## Variables de entorno

```env
DATABASE_URL="postgresql://..."
ADMIN_EMAIL="admin@zibanails.com"
ADMIN_PASSWORD_HASH="$2a$10$..."
JWT_SECRET="tu-secret-aqui"
NEXT_PUBLIC_WHATSAPP_NUMBER="549..."
NEXT_PUBLIC_INSTAGRAM_HANDLE="ziba.nails"
```

## Generar hash de contraseña

```bash
node -e "console.log(require('bcryptjs').hashSync('tu-password', 10))"
```

## Deploy

El proyecto está configurado para deploy en Vercel:

```bash
npm run build
```

## Estructura del proyecto

```
app/              # Rutas y páginas
components/       # Componentes React
  admin/         # Componentes del panel admin
  booking/       # Componentes del sistema de turnos
  landing/       # Componentes de la landing page
  layout/        # Layout components
  ui/            # Componentes UI base
db/              # Esquemas y conexión a DB
lib/             # Utilidades y acciones
  actions/       # Server actions
  validations/   # Schemas Zod
```

## Licencia

MIT
#Analizar y crear plan de implementacion para solucionar las advertencias y errores presentes.
#Contexto:
#Material de ayuda: