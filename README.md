# Mediodía

> **Estado:** en desarrollo (fase de documentación SDD completada hasta *TASKS*; la aplicación aún no está implementada).
> *Nombre de trabajo; puede cambiar.*

Plataforma web para La Paz, Bolivia, donde **pequeños restaurantes publican su menú del día** y los **oficinistas aseguran su almuerzo** con tres formas de compra: **pedido del día**, **pase semanal** (5 almuerzos, lun–vie) y **suscripción mensual** (4 semanas). El restaurante conoce con anticipación cuántas porciones cocinar y gestiona todos sus pedidos en un solo panel, sin sobreventa.

## Integrantes

| Integrante | Usuario de GitHub | Área principal |
|---|---|---|
| _Integrante A_ | _@usuario_ | Lado restaurante |
| _Integrante B_ | _@usuario_ | Núcleo transaccional |
| _Integrante C_ | _@usuario_ | Lado cliente |

## Tecnologías (ver justificación en `docs/03-plan-tecnico.md`)

Next.js · TypeScript · SQLite (`better-sqlite3`) · Zod · Vitest · Playwright

## Instalación y ejecución

> Se completará cuando exista la aplicación (tareas T01, T04 y T63). Objetivo: tres comandos.

```bash
npm install
npm run db:seed
npm run dev
```

## Documentación del proceso (SDD)

| Fase | Documento |
|---|---|
| Descubrimiento y propuesta de valor | [`docs/00-descubrimiento.md`](docs/00-descubrimiento.md) |
| Enfoque, Business Model Canvas y competidores | [`docs/01-enfoque-canvas-competencia.md`](docs/01-enfoque-canvas-competencia.md) |
| SPECIFY — Especificación | [`docs/02-especificacion.md`](docs/02-especificacion.md) |
| PLAN — Plan técnico | [`docs/03-plan-tecnico.md`](docs/03-plan-tecnico.md) |
| TASKS — Tareas y responsables | [`docs/04-tareas.md`](docs/04-tareas.md) |
| VALIDATE — Validación | `docs/05-validacion.md` *(pendiente)* |

## Flujo de trabajo

Usamos GitFlow (`main`, `develop`, `feature/*`, `release/*`). Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).
