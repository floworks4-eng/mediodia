# Mediodía

> **Estado:** v1.1.6, versión de demostración. Las pantallas usan una API con las reglas en el servidor y Postgres (Supabase) como base opcional; sin configurarla, los datos viven en el navegador. Los restaurantes son ficticios y los pagos se simulan.
> **Nombre definitivo:** Mediodía.

Plataforma web para el piloto del **Centro de La Paz**, donde **pequeños restaurantes publican su menú del día** y **oficinistas aseguran su almuerzo** con tres formas de compra: pedido del día, pase semanal y suscripción mensual. El restaurante conoce con anticipación cuántas porciones cocinar y gestiona todos sus pedidos en un solo panel, sin sobreventa.

**En línea:** https://mediodia-steel.vercel.app

**Presentación:** es la portada de la app (`/`). Copia en PDF: [docs/presentacion.pdf](docs/presentacion.pdf). Guion: [docs/09-guion-15-min.md](docs/09-guion-15-min.md).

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

### Cómo recorrer la demo

1. Abre `/app` en una pestaña y `/negocio/pedidos` en otra (se sincronizan).
2. En `/app`, entra a un restaurante, agrega platos y confirma el pedido: verás el seguimiento con el sol.
3. En `/negocio/pedidos`, acepta el pedido: la tarjeta pasa a "En cocina", se descuentan las porciones y el sol del cliente avanza.
4. En `/negocio`, mira cómo cambian las ventas y las métricas. "Simular pedido" agrega pedidos de clientes ficticios.
5. El botón **Demo** cambia el día, la hora (prueba 10:45 para ver la hora límite del pase), el oficinista y el restaurante. "Reiniciar" vuelve al estado inicial.

## Documentación del proceso (SDD)

| Fase | Documento |
|---|---|
| Descubrimiento y propuesta de valor | [`docs/00-descubrimiento.md`](docs/00-descubrimiento.md) |
| Enfoque, Business Model Canvas y competidores | [`docs/01-enfoque-canvas-competencia.md`](docs/01-enfoque-canvas-competencia.md) |
| SPECIFY — Especificación | [`docs/02-especificacion.md`](docs/02-especificacion.md) |
| PLAN — Plan técnico | [`docs/03-plan-tecnico.md`](docs/03-plan-tecnico.md) |
| TASKS — Tareas y responsables | [`docs/04-tareas.md`](docs/04-tareas.md) |
| Branding | [`docs/06-branding.md`](docs/06-branding.md) |
| Pitch: guion, datos y modelo de ingresos | [`docs/07-pitch.md`](docs/07-pitch.md) |
| VALIDATE — Validación | [`docs/05-validacion.md`](docs/05-validacion.md) *(faltan algunos criterios y la prueba con usuarios)* |
| Entrevistas | [`docs/entrevistas.md`](docs/entrevistas.md) *(por completar)* |
| Backend | [`docs/10-backend.md`](docs/10-backend.md) |
| Reparto de lo que falta | [`docs/08-reparto.md`](docs/08-reparto.md) |

## Orden real del proceso

Según el historial de Git:

| Fecha (2026) | Qué pasó |
|---|---|
| 6 de diciembre | Documentación SDD inicial, con la especificación en borrador |
| 7 de diciembre | Primera versión de código: una demo visual sin backend |
| 13 de diciembre | App por restaurantes y sistema del negocio |
| 14 y 16 de diciembre | Los tres integrantes firman la especificación |

La especificación se **escribió** antes de programar, pero se **aprobó** después: la demo visual salió antes de las tres firmas. Con la regla de SDD debimos aprobarla primero.

## Flujo de trabajo

Usamos GitFlow (`main`, `develop`, `feature/*`, `release/*`). Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).
