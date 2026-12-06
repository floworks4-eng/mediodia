# Guía de trabajo en equipo (GitFlow)

Un equipo, un repositorio, un producto. Los tres integrantes trabajan sobre este repositorio, cada uno con su propia cuenta de GitHub.

## Ramas

| Rama | Propósito | Sale de | Se integra en |
|---|---|---|---|
| `main` | Versiones estables, etiquetadas (`v1.0.0`) | — | — |
| `develop` | Integración continua del equipo | `main` | `release/*` |
| `feature/T<id>-descripcion` | Una tarea de `docs/04-tareas.md` | `develop` | `develop` (por PR) |
| `release/vX.Y.Z` | Congelar y estabilizar una versión | `develop` | `main` **y** `develop` |
| `hotfix/descripcion` | Corrección urgente sobre `main` | `main` | `main` **y** `develop` |

Nunca se hace commit directo en `main` ni en `develop` (salvo el commit inicial del repositorio).

## Flujo diario de una tarea

```bash
git checkout develop && git pull
git checkout -b feature/T12-menu-del-dia
# ... trabajar en commits pequeños ...
git add <archivos> && git commit -m "feat(menu): publica el menú del día (T12)"
git push -u origin feature/T12-menu-del-dia
# abrir Pull Request hacia develop con la plantilla
```

Antes de pedir revisión: `git fetch && git rebase origin/develop` para resolver conflictos en tu rama.

## Mensajes de commit

Formato: `tipo(ámbito): descripción en presente (T<id>)`

Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.
Ejemplos: `feat(pedidos): crea pedido suelto con idempotencia (T14)` · `test(inventario): prueba de concurrencia de la última porción (T20)`

## Pull requests y revisión

- Un PR por tarea, pequeño y enfocado, hacia `develop`.
- Lo revisa **otra persona** (rotación A → B → C → A). Se revisan: reglas de negocio, pruebas, legibilidad y que cumpla los criterios de aceptación.
- Se integra con *Squash and merge* o *Merge commit* (acordar uno y mantenerlo) cuando: hay 1 aprobación y pasan lint, pruebas y build.
- Los comentarios de revisión quedan en el PR: son evidencia del proceso.

## Release

1. Cuando `develop` tenga las funcionalidades completas: `git checkout -b release/v1.0.0 develop`.
2. Solo correcciones y documentación en esa rama; ejecutar todas las pruebas y completar `docs/05-validacion.md`.
3. Merge a `main`, etiqueta `git tag -a v1.0.0 -m "Primera versión estable"` y merge de vuelta a `develop`.

## Uso de agentes de IA

Cada integrante puede usar su agente (Claude Code, Codex, Copilot, Cursor…), pero:
- Entregarle siempre la especificación, el plan y la tarea concreta.
- Revisar y entender todo lo que genera; cuestionar sus decisiones.
- Cada commit lo hace la persona responsable de la tarea, desde **su** cuenta.
- No subir secretos ni datos reales de terceros.

## Documentación como proceso

Los documentos SDD de `docs/` se actualizan **durante** el desarrollo (no al final). Si el alcance cambia, se edita la especificación/plan/tareas en el mismo PR que lo provoca.
