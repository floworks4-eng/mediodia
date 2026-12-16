# Mediodía

> **Estado:** v1.1.7, versión de demostración. Las pantallas usan una API con las reglas en el servidor y Postgres (Supabase) como base opcional; sin configurarla, los datos viven en el navegador. Los restaurantes son ficticios y los pagos se simulan.
> **Nombre definitivo:** Mediodía.

Plataforma web para el piloto del **Centro de La Paz**, donde **pequeños restaurantes publican su menú del día** y **oficinistas aseguran su almuerzo** con tres formas de compra: pedido del día, pase semanal y suscripción mensual. El restaurante conoce con anticipación cuántas porciones cocinar y gestiona todos sus pedidos en un solo panel, sin sobreventa.

**En línea:** https://mediodia-steel.vercel.app

## Integrantes

| Integrante | Usuario de GitHub | Área principal |
|---|---|---|
| Leo | `floworks4-eng` | Núcleo transaccional |
| Julia | `juliapm-prog` | Lado restaurante |
| Vale | `valevaldeza1707-del` | Lado cliente |

## Tecnologías (ver justificación en `docs/03-plan-tecnico.md`)

Next.js · TypeScript · CSS Modules · GSAP · Vitest · Supabase (Postgres). Playwright recorre la demo de punta a punta.

## Instalación y ejecución

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Hay tres zonas:

| Ruta | Para quién | Qué hay |
|---|---|---|
| `/` | Todos | Pitch del proyecto: por qué mediodía, datos con fuente, precios e ingresos |
| `/app` | Oficinista | Restaurantes, carta, carrito, seguimiento del pedido y pase semanal |
| `/negocio` | Restaurante | Resumen con métricas, pedidos, carta y stock, clientes y pases, finanzas |

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas de reglas y de la base (Vitest) |
| `npm run test:e2e` | Recorrido de la demo en un navegador de 360 px (Playwright; la primera vez: `npx playwright install chromium`) |
| `npm run lint` | Revisión de código (ESLint) |
| `npm run build` | Compilación de producción |

### Con base de datos (opcional)

Sin configurar nada, los datos viven en el navegador. Para usar Supabase: copia `.env.example` como `.env.local`, pon la clave secreta, aplica `supabase/migrations/` y carga los restaurantes con `select public.cargar_demo();`. El detalle está en [docs/10-backend.md](docs/10-backend.md).

## Documentación del proceso (SDD)

| Fase | Documento |
|---|---|
| Descubrimiento y propuesta de valor | [`docs/00-descubrimiento.md`](docs/00-descubrimiento.md) |
| Enfoque, Business Model Canvas y competidores | [`docs/01-enfoque-canvas-competencia.md`](docs/01-enfoque-canvas-competencia.md) |
| SPECIFY — Especificación | [`docs/02-especificacion.md`](docs/02-especificacion.md) |
| PLAN — Plan técnico | [`docs/03-plan-tecnico.md`](docs/03-plan-tecnico.md) |
| TASKS — Tareas y responsables | [`docs/04-tareas.md`](docs/04-tareas.md) |
| Branding | [`docs/06-branding.md`](docs/06-branding.md) |
| Pitch: datos y modelo de ingresos | [`docs/07-pitch.md`](docs/07-pitch.md) |
| VALIDATE — Validación | [`docs/05-validacion.md`](docs/05-validacion.md) |
| Backend | [`docs/10-backend.md`](docs/10-backend.md) |

## Flujo de trabajo

Usamos GitFlow (`main`, `develop`, `feature/*`, `release/*`). Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).
