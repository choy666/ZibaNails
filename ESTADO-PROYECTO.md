# Estado Actual del Proyecto - Ziba Nails

**Fecha de documentación:** Abril 2026  
**Versión del proyecto:** 0.2.0  
**Estado general:** Sistema production-ready con hardening completo

---

## Resumen del Proyecto

Ziba Nails es un sistema de gestión de turnos para estudio de uñas y pestañas, construido con Next.js 14, PostgreSQL (Neon) y Drizzle ORM. Incluye landing page con diseño beauty premium, sistema de reserva de turnos con wizard de 4 pasos, panel de administración protegido con JWT, y integración con WhatsApp.

---

## Estructura Implementada

### Base de Datos (`db/`)

**Esquemas definidos:**

| Tabla | Descripción | Estado |
|-------|-------------|--------|
| `business_config` | Configuración del negocio (horarios, contacto, señas) | ✅ Esquema completo |
| `services` | Servicios ofrecidos (nombre, precio, duración, categoría) | ✅ Esquema completo |
| `appointments` | Turnos reservados (cliente, horario, estado, tracking) | ✅ Esquema completo |
| `customers` | Clientes registrados (datos de contacto, visitas) | ✅ Esquema completo |

**Campos clave implementados:**
- `workSchedule` (JSONB) para horarios por día de semana
- `startAt`/`endAt` timestamps para manejo preciso de rangos de tiempo
- `status` (pendiente/confirmado/cancelado/completado/no_asistio) - workflow avanzado
- `customerId` - relación con tabla customers (CRM)
- `whatsappSent` y `depositPaid` para tracking de operaciones
- Timestamps de auditoría: `confirmedAt`, `cancelledAt`, `completedAt`
- Notas internas: `notes`, `cancellationReason`

**Nuevas tablas:**
| Tabla | Descripción | Estado |
|-------|-------------|--------|
| `blocked_slots` | Bloqueo manual de días/horarios | ✅ Production-ready |
| `appointment_history` | Auditoría de cambios de estado | ✅ Production-ready |

### Frontend Components

**Landing Page (`components/landing/`):**
- ✅ `Hero.tsx` - Banner principal con CTA
- ✅ `Services.tsx` - Grid de servicios (lectura desde DB)
- ✅ `Pricing.tsx` - Precios destacados
- ✅ `Conditions.tsx` - Condiciones visibles (50% seña)
- ✅ `Location.tsx` - Ubicación y contacto

**Sistema de Turnos (`components/booking/`):**
- ✅ `BookingWizard.tsx` - Wizard de 4 pasos (servicio → fecha → hora → datos)
- ✅ `ServiceSelector.tsx` - Cards de servicios clickeables
- ✅ `DatePicker.tsx` - Calendario con días disponibles
- ✅ `TimeSlots.tsx` - Grid de horarios disponibles
- ✅ `ClientForm.tsx` - Formulario de datos del cliente
- ✅ `Confirmation.tsx` - Resumen y botón WhatsApp

**UI Base (`components/ui/`):**
- ✅ `Button.tsx` - Botones con estilos beauty
- ✅ `Card.tsx` - Cards con sombras suaves
- ✅ `Input.tsx` - Inputs estilizados
- ✅ `Badge.tsx` - Indicadores visuales
- ✅ `Toast.tsx` - Notificaciones

**Layout (`components/layout/`):**
- ✅ `Header.tsx` - Navegación con logo (Server Component con auth)
- ✅ `MobileMenu.tsx` - Menú hamburguesa móvil con auth
- ✅ `Footer.tsx` - Contacto y redes

**Panel Admin (`components/admin/`):**
- ✅ `AppointmentsList.tsx` - Lista con acciones rápidas por estado
- ✅ `AppointmentFilters.tsx` - Filtros con nuevos estados
- ✅ `DashboardStats.tsx` - Métricas extendidas (confirmados, ingresos est.)
- ✅ `LoginForm.tsx` - Formulario de login completo
- ✅ `BusinessConfigForm.tsx` - Configuración del negocio
- ✅ `ServicesTable.tsx` + `ServiceForm.tsx` - CRUD servicios
- ✅ Acciones contextuales según estado del turno
- ✅ Indicadores visuales: WhatsApp enviado, seña pagada, cliente recurrente

### Backend (Server Actions)

**Acciones implementadas (`lib/actions/`):**

| Archivo | Funcionalidad | Estado |
|---------|---------------|--------|
| `appointments.ts` | CRUD con hardening anti-race-condition | ✅ Production-ready |
| `appointment-transitions.ts` | Máquina de estados avanzada | ✅ Production-ready |
| `availability.ts` | Cálculo real de slots disponibles | ✅ Production-ready |
| `blocked-slots.ts` | Gestión de bloqueos manuales | ✅ Production-ready |
| `services.ts` | CRUD de servicios | ✅ Implementado |
| `config.ts` | Gestión de configuración del negocio | ✅ Implementado |
| `auth.ts` | Login/logout con JWT | ✅ Implementado |

**Lógica de negocio (`lib/`):**
| Archivo | Funcionalidad | Estado |
|---------|---------------|--------|
| `availability.ts` | Cálculo de disponibilidad real | ✅ Production-ready |
| `business-hours.ts` | Validación de horarios de atención | ✅ Production-ready |
| `transitions.ts` | Máquina de estados + mensajes WhatsApp | ✅ Production-ready |
| `errors.ts` | Manejo de errores estandarizado | ✅ Production-ready |
| `whatsapp.ts` | Generación de links wa.me | ✅ Implementado |

**Tipos (`types/`):**
| Archivo | Descripción | Estado |
|---------|-------------|--------|
| `api.ts` | Respuestas API estandarizadas | ✅ Production-ready |

**Autenticación (`lib/auth.ts` + `middleware.ts`):**
- ✅ Hash de contraseñas con bcrypt
- ✅ Generación de JWT con expiración (24h) usando jose
- ✅ Verificación de tokens
- ✅ **Middleware de protección de rutas (`middleware.ts`)** - **FIXED:** Eliminado redirect loop en `/admin/login`
  - Excluye rutas públicas: `/admin/login`, `/_next/*`, `/favicon.ico`
  - Redirige usuarios autenticados de `/admin/login` a `/admin/dashboard`
  - Protección JWT en todas las rutas `/admin/*` excepto login
  - **FIXED:** Redirección consistente para no-admins a `/admin/login`
- ✅ Admin fijo (adminziba/adminziba2045) + soporte usuarios DB
- ✅ **Componente Logo** (`components/ui/Logo.tsx`) - SVG inline con branding Ziba Nails
  - Variantes: `public` (naviga a `/`) y `admin` (naviga a `/admin/dashboard`)
  - Diseño beauty premium con gradiente rosa (#E75480 → #F78FB3)
  - Animación hover sutil (scale 105%)
  - Integrado en `Header.tsx` y `MobileMenu.tsx`

**Validaciones (`lib/validations/`):**
| Archivo | Validaciones | Estado |
|---------|--------------|--------|
| `appointment.ts` | Estados: pendiente, confirmado, cancelado, completado, no_asistio | ✅ Production-ready |
| `blocked-slot.ts` | Bloqueos de horarios con validaciones | ✅ Production-ready |
| `user.ts` | Login y registro | ✅ Implementado |

**Integraciones (`lib/whatsapp.ts`):**
- ✅ Generación de links wa.me dinámicos
- ✅ Mensajes predefinidos para cada momento del flujo

### Rutas (App Router)

| Ruta | Descripción | Estado |
|------|-------------|--------|
| `/` | Landing page | ✅ Implementada |
| `/turno` | Wizard de reserva | ✅ Implementada |
| `/admin/login` | Login de administrador | ✅ Implementada |
| `/admin/dashboard` | Resumen de turnos | ✅ Implementada |
| `/admin/turnos` | Gestión de turnos | ✅ Implementada |
| `/admin/servicios` | CRUD de servicios | ✅ Implementada |
| `/admin/configuracion` | Configuración del negocio | ✅ Implementada |

---

## Configuración Técnica

### Dependencias Instaladas

**Core:**
- Next.js 14.2.0
- React 18.3.0
- TypeScript 5

**Base de datos:**
- Drizzle ORM 0.30.0
- @neondatabase/serverless 0.9.0
- drizzle-kit 0.20.0

**Autenticación:**
- jose 5.2.0 (JWT)
- bcryptjs 2.4.3

**Validación:**
- zod 3.22.0

**UI/UX:**
- Tailwind CSS 3.4.0
- lucide-react 0.400.0
- date-fns 3.6.0
- clsx 2.1.0
- tailwind-merge 2.2.0

### Scripts Disponibles

```bash
npm run dev          # Desarrollo
npm run build        # Build de producción
npm run db:generate  # Generar migraciones
npm run db:migrate   # Ejecutar migraciones
npm run db:push      # Push esquema a DB
npm run db:studio    # Drizzle Studio
```

### Variables de Entorno Requeridas

```env
DATABASE_URL="postgresql://..."
ADMIN_EMAIL="admin@zibanails.com"
ADMIN_PASSWORD_HASH="$2a$10$..."
JWT_SECRET="tu-secret-aqui"
JWT_EXPIRES_HOURS="24"
NEXT_PUBLIC_APP_URL="https://..."
NEXT_PUBLIC_WHATSAPP_NUMBER="549..."
NEXT_PUBLIC_INSTAGRAM_HANDLE="ziba.nails"
```

---

## Estado de Features

### ✅ Completadas

1. **Estructura base del proyecto**
   - Configuración Next.js con App Router
   - Tailwind CSS con tema personalizado (paleta beauty)
   - TypeScript configurado

2. **Base de datos**
   - Esquemas completos definidos
   - Tipos TypeScript generados
   - Conexión a Neon configurada

3. **Landing page**
   - Diseño responsive beauty premium
   - Paleta de colores: `#E75480`, `#F78FB3`, `#FFF5F7`
   - Componentes visuales completos

4. **Sistema de turnos (frontend)**
   - Wizard de 4 pasos funcional
   - Selección de servicios desde DB
   - Calendario con días disponibles
   - Slots de horario dinámicos

5. **Panel de administración**
   - Rutas protegidas con JWT
   - Login funcional
   - Estructura de páginas completa

6. **Server Actions Production-Ready**
   - CRUD completo para turnos con transacciones seguras
   - Verificación anti-overlap (protección contra double-booking)
   - Validación de horarios de negocio en backend
   - Sistema de estados avanzado (máquina de estados)
   - Auto-link de clientes por teléfono
   - CRUD completo para servicios
   - Gestión de configuración
   - Cálculo real de disponibilidad

7. **Integración WhatsApp**
   - Generador de links dinámicos
   - Mensajes personalizados por estado
   - Tracking de mensajes enviados (`whatsappSent`)

8. **Sistema Production-Ready**
   - Manejo de errores estandarizado (`ApiResponse<T>`)
   - Validaciones Zod robustas en backend
   - Protección contra race conditions
   - Auditoría de cambios de estado
   - Bloqueo manual de horarios

### 🚧 En Progreso / Pendiente

1. **Features adicionales (roadmap futuro)**
   - Calendario visual tipo Google Calendar (vista semanal/diaria)
   - Recordatorios automáticos (cron jobs)
   - Página de CRM clientes (`/admin/clientes`)
   - Integración de pagos online (MercadoPago)
   - Persistencia wizard en localStorage
   - Sistema de Toast notifications global

2. **Deploy**
   - ✅ Build de Next.js exitoso
   - ✅ Variables de entorno configuradas
   - ✅ Script de migraciones SQL creado (`scripts/migrations.sql`)
   - 🚧 Ejecutar migraciones en DB de producción (manual)
   - 🚧 Configuración Vercel pendiente

3. **Testing final**
   - Pruebas end-to-end de flujo completo
   - Testing en dispositivos móviles

---

## Próximos Pasos Recomendados

1. **Completar testing local**
   - Probar flujo completo de reserva
   - Verificar panel admin con datos reales
   - Confirmar integración WhatsApp

2. **Preparar para deploy**
   - Crear proyecto en Vercel
   - Configurar variables de entorno
   - Ejecutar migraciones en DB de producción

3. **Features futuras (roadmap)**
   - Calendario visual tipo Google Calendar
   - Recordatorios automáticos (cron)
   - Dashboard analítico
   - Integración de pagos online

---

## Notas Técnicas

- **Validación robusta:** Todos los inputs críticos usan Zod en el backend con manejo de errores estandarizado
- **Modelo de turnos:** Implementado con `startAt`/`endAt` para manejo preciso de rangos
- **Protección anti-overlap:** Verificación de disponibilidad antes de crear turno (race-condition safe)
- **Validación horarios:** Turnos fuera de horario de atención son rechazados en backend
- **Máquina de estados:** Transiciones controladas (pendiente → confirmado → completado/cancelado/no_asistio)
- **Autenticación segura:** Passwords hasheados con bcrypt, JWT con expiración de 24h usando jose
- **Auto-link clientes:** Creación automática de clientes por teléfono con contador de visitas
- **Diseño responsive:** Mobile-first con Tailwind CSS
- **Base de datos:** PostgreSQL en Neon con Drizzle ORM, transacciones seguras
- **API estandarizada:** Todas las Server Actions retornan `ApiResponse<T>` con `{ success, data?, error?, code? }`

---

*Documento generado automáticamente. Estado actualizado a abril 2026.*
