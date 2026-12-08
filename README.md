# Mediodía

> **Estado:** v0.1 de demostración, **solo frontend** (sin backend). Los datos viven en el navegador; el backend con SQLite llega en los siguientes cortes.
> *Nombre de trabajo; puede cambiar.*

Plataforma web para La Paz, Bolivia, donde **pequeños restaurantes publican su menú del día** y los **oficinistas aseguran su almuerzo** con tres formas de compra: **pedido del día**, **pase semanal** (5 almuerzos, lun–vie) y **suscripción mensual** (4 semanas). El restaurante conoce con anticipación cuántas porciones cocinar y gestiona todos sus pedidos en un solo panel, sin sobreventa.

## Integrantes

| Integrante | Usuario de GitHub | Área principal |
|---|---|---|
| _Integrante A_ | _@usuario_ | Lado restaurante |
| _Integrante B_ | _@usuario_ | Núcleo transaccional |
| _Integrante C_ | _@usuario_ | Lado cliente |

## Tecnologías (ver justificación en `docs/03-plan-tecnico.md`)

Next.js · TypeScript · CSS Modules · GSAP · Vitest — próximamente SQLite (`better-sqlite3`), Zod y Playwright

## Instalación y ejecución

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. La landing está en `/` y la app en `/menus`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas del dominio (Vitest) |
| `npm run lint` | Revisión de código (ESLint) |
| `npm run build` | Compilación de producción |

### Cómo recorrer la demo

1. En `/menus`, elige un restaurante y haz un pedido o contrata un pase semanal.
2. Abre el botón **Demo** (abajo a la izquierda) y cambia a un usuario restaurante, o abre `/panel` en otra pestaña.
3. En el panel, acepta el pedido: las porciones se descuentan y suben las de "Cocinar hoy".
4. Cambia la hora del modo demo a 10:45 para ver cómo se cierra la elección del plato del día.
5. "Reiniciar datos" vuelve todo al estado inicial.

## Documentación del proceso (SDD)

| Fase | Documento |
|---|---|
| Descubrimiento y propuesta de valor | [`docs/00-descubrimiento.md`](docs/00-descubrimiento.md) |
| Enfoque, Business Model Canvas y competidores | [`docs/01-enfoque-canvas-competencia.md`](docs/01-enfoque-canvas-competencia.md) |
| SPECIFY — Especificación | [`docs/02-especificacion.md`](docs/02-especificacion.md) |
| PLAN — Plan técnico | [`docs/03-plan-tecnico.md`](docs/03-plan-tecnico.md) |
| TASKS — Tareas y responsables | [`docs/04-tareas.md`](docs/04-tareas.md) |
| Branding | [`docs/06-branding.md`](docs/06-branding.md) |
| VALIDATE — Validación | `docs/05-validacion.md` *(pendiente)* |

## Flujo de trabajo

Usamos GitFlow (`main`, `develop`, `feature/*`, `release/*`). Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).
