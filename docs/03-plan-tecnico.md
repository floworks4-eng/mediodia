# 03 · Plan técnico (PLAN)

> **Estado:** BORRADOR v0.2 — deriva de `02-especificacion.md` v0.2. Cambios de v0.2: estilos con CSS Modules, animación con GSAP y una primera versión solo frontend (§1.1). Debe ser entendido y aprobado por los tres integrantes.
> Principio rector: **la solución más simple que cumpla los criterios de aceptación.** Si algo parece demasiado complejo, se recorta.

---

## 1. Decisiones tecnológicas y justificación

| Tema | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| Tipo de app | Web responsive (móvil primero) | Se comparte por enlace/QR; una sola app para ambos roles | App nativa (instalación, distribución) |
| Framework | **Next.js (App Router) + TypeScript** | Frontend y backend en un proyecto; tipado ayuda a las reglas de negocio | Express + React separados (2 proyectos que mantener) |
| Base de datos | **Supabase (Postgres)** | Las tres personas trabajan contra la misma base, hay transacciones reales y seguridad por fila | SQLite (un archivo local en cada computadora, no se comparte) |
| Acceso a datos | **SQL directo en capa de repositorio** (sin ORM) | Menos magia, el equipo entiende cada consulta; fácil migrar a Postgres | Prisma/Drizzle (más herramientas que aprender) |
| Validación | **Zod** | Valida entradas en el servidor y comparte tipos | Validación manual |
| Estilos | **CSS Modules** + variables CSS de la marca (`docs/06-branding.md`) | Sin dependencias extra; cada componente tiene su CSS | Tailwind (otra sintaxis que aprender), librerías pesadas de componentes |
| Animación | **GSAP** (`gsap` + `@gsap/react`): ScrollTrigger, SplitText, DrawSVG y Flip | Animaciones de scroll y del logo con control fino; plugins gratuitos; `useGSAP` limpia todo al desmontar | Solo CSS (no permite scroll ligado ni secuencias), Framer Motion (más pesado para scroll) |
| Pruebas | **Vitest** (unitarias/servicios) + **Playwright** (1–2 flujos E2E) | Vitest es rápido; E2E demuestra el escenario de demo | Solo pruebas manuales |
| Autenticación | Sesión simple por cookie con **usuarios de demo** (sin contraseñas reales) | Cumple RF-37 sin riesgo ni complejidad | OAuth/Auth completo |
| Tiempo real | **Sondeo corto (polling cada 5 s)** en bandeja y estado del pedido | Suficiente para el demo, mucho más simple que WebSockets | Supabase Realtime / SSE |
| Tareas programadas | Un **reloj lógico en el servicio** (evalúa vencimientos al consultar + endpoint `/api/tick`) | Evita cron y procesos extra; testeable con reloj simulado | Cron/colas |

### 1.1 Versión 0.1: solo frontend

Para validar la experiencia antes de tener backend, la primera versión corre **solo en el navegador**:

- Los datos de demostración (`src/data/semilla.ts`) se guardan en `localStorage` mediante `src/store/demo.tsx`.
- Todas las reglas (precios, sobreventa, idempotencia, pases, hora límite, producción) viven en `src/domain/` como **funciones puras** con pruebas en Vitest. El backend las reutilizará sin cambios: solo cambia quién guarda el estado (SQLite en lugar del navegador).
- Un control "Modo demo" permite cambiar el día, la hora (reloj simulado), el oficinista y el restaurante, y **simular pedidos entrantes** para mostrar el sistema del restaurante en movimiento.
- La app tiene dos zonas: `/app` (oficinista, estilo *liquid glass*: vidrio translúcido sobre luces cálidas) y `/negocio` (restaurante, herramienta de trabajo con barra lateral). Las métricas del negocio salen de `src/domain/metricas.ts`, calculadas siempre desde los pedidos reales del estado.
- Dos pestañas abiertas (oficinista y restaurante) se sincronizan con el evento `storage`.

Límite conocido: sin servidor no hay concurrencia real entre dispositivos; la prueba de "la última porción" (CA-04) se cubre a nivel de dominio y se repetirá contra Postgres.

> **Reloj simulado.** Para poder demostrar HLP, vencimientos y semanas sin esperar, el sistema usa un servicio `clock` que en modo demo permite fijar la fecha/hora (panel admin). Es clave para las pruebas y el Demo Day.

## 2. Arquitectura general

Monolito modular en capas, con dependencias **solo hacia abajo**:

```
 UI (páginas y componentes React)
        │  llama a
 API (Route Handlers: validan con Zod, resuelven el usuario)
        │  llama a
 Servicios de dominio (reglas de negocio puras: RN0–RN14)
        │  usa
 Repositorios (Supabase)
        │
     Postgres en Supabase
```

- **Servicios de dominio:** sin dependencia de Next ni de la base; reciben datos y el `clock`. Aquí viven las reglas (cupo, sobreventa, precios, estados). Son lo más probado.
- **Repositorios:** único lugar con SQL. Los servicios los reciben por parámetro (inyección simple) para probar con una base en memoria.
- **API:** delgada; traduce HTTP ⇄ servicios y errores a mensajes claros.

## 3. Estructura de carpetas

```
prografinal/
├─ README.md
├─ docs/                      # SDD: 00..06 en Markdown
├─ app/                       # Next.js (App Router)
│  ├─ page.tsx                # landing con animaciones de scroll
│  ├─ app/                    # oficinista: inicio, restaurante/[id], pedidos/[id], pase
│  ├─ negocio/                # restaurante: resumen, pedidos, carta, clientes, finanzas
│  └─ api/                    # Route Handlers (cuando exista backend)
├─ src/
│  ├─ domain/                 # tipos y reglas puras (pricing, cupos, estados)
│  ├─ services/               # casos de uso: pedidos, pases, pagos, avisos
│  ├─ repositories/           # SQL por entidad
│  ├─ db/                     # conexión, migraciones (schema.sql), seed
│  ├─ lib/                    # clock, ids, formato Bs, registro de GSAP
│  ├─ data/                   # semilla de datos de demostración
│  ├─ store/                  # estado de la demo en el navegador (v0.1)
│  └─ components/             # marca/, landing/, cliente/, negocio/, ui/
├─ tests/
│  ├─ unit/                   # reglas y servicios (Vitest)
│  └─ e2e/                    # escenario de demo (Playwright)
├─ .github/                   # plantilla de PR, CODEOWNERS opcional
├─ .gitignore · package.json · tsconfig.json
```

## 4. Modelo de datos (Postgres)

La estructura vigente está en `supabase/migrations/`. Todas las tablas tienen seguridad por fila: solo la carta (restaurantes y platos) se puede leer sin la clave secreta del servidor.

```
usuario(id, nombre, rol[oficinista|restaurante|admin], restaurante_id?, ...)
restaurante(id, nombre, zona, direccion, contacto, acepta_recoger, acepta_entrega,
            costo_entrega_bs, hlp, hls, cupo_pases_dia, descuento_semanal_pct,
            descuento_mensual_pct, plato_defecto_id)
menu_dia(id, restaurante_id, fecha, porciones_total, UNIQUE(restaurante_id, fecha))
plato(id, menu_dia_id, nombre, precio_bs, porciones_disp, agotado)
pase(id, usuario_id, restaurante_id, tipo[semanal|mensual], semana_inicio,
     precio_pactado_bs, estado, forma_pago[unico|cuotas])
credito(id, pase_id, fecha, movido_a, estado[reservado|elegido|saltado|reprogramado|consumido|caducado],
        plato_id?, es_defecto)
pedido(id, usuario_id, restaurante_id, fecha, modalidad, hora, total_bs, estado,
       origen[suelto|credito], credito_id?, idempotency_key UNIQUE, expira_en)
pedido_item(id, pedido_id, plato_id, cantidad, precio_unit_bs)
pago(id, usuario_id, referencia[pedido|pase|cuota], referencia_id, monto_bs,
     metodo[qr|transferencia|efectivo], estado[pendiente|pagado|fallido])
comision(id, pedido_id | pase_id, fecha, base_bs, pct, monto_bs)
aviso(id, usuario_id, tipo, mensaje, leido, creado_en)
config_demo(id, fecha_simulada?)   # reloj
```

**Restricciones clave en la base:** `UNIQUE(usuario_id, restaurante_id, semana_inicio)` para RN7; `UNIQUE(idempotency_key)` para RN8; `CHECK(porciones_disp >= 0)` como red de seguridad de RN1.

## 5. Componentes y responsabilidades

| Módulo | Responsabilidad | Reglas / RF |
|---|---|---|
| `catalogo` | Listar menús con filtros zona/presupuesto/modalidad; calcular total | RF-01..03 |
| `pedidos` | Crear pedido suelto, aceptar/rechazar, avanzar estado, vencer, cancelar | RF-04, 10, 12, 23, 24, 31, RN1, RN5 |
| `inventario` | **Reservar/descontar porciones de forma atómica** | RF-30, RN1, RN10, RNF-05 |
| `pases` | Contratar semanal/mensual, crear créditos, precio pactado, suspender | RF-05, 06, RN0, 7, 9, 13, 14 |
| `calendario` | Elegir plato, saltar, reprogramar, plato por defecto a la HLP | RF-07..09, 32, RN2..4 |
| `produccion` | Totales por plato = pedidos confirmados + créditos | RF-25 |
| `pagos` | Registrar pagos simulados, fallos, cuotas | RF-34, RN9 |
| `comisiones` | Calcular y registrar comisión al entregar | RF-35, RN12 |
| `avisos` | Crear y listar avisos en la app | RF-10 |
| `admin` | Reloj simulado, reinicio y seed | RF-36, RF-37 |

### 5.1 Algoritmo anti-sobreventa (RN1, RNF-05)

Una función de Postgres por operación crítica (una sola transacción):

```sql
update plato set porciones_disp = porciones_disp - :n
 where id = :plato and porciones_disp >= :n and not agotado;
-- si no cambió ninguna fila: cancelar todo y responder "agotado"
update pedido set estado = 'confirmado' where id = :pedido and estado = 'pendiente';
```

La condición del `update` bloquea la fila, así que dos aceptaciones simultáneas no pueden descontar la misma última porción. Se prueba con dos llamadas concurrentes (CA-04).

### 5.2 Cupos de pases (RN10)

Al contratar, para cada día de la semana: `reservadas_hoy + 1 <= cupo_pases_dia`; todo o nada en una transacción. Las porciones de pases se **reservan en el contador del día**, reduciendo las disponibles para pedidos sueltos.

### 5.3 Idempotencia (RN8)

El cliente envía `idempotency_key` (UUID) por intento; un `UNIQUE` en `pedido` y `pago` devuelve el registro existente si se repite.

## 6. Diseño de la interfaz (mínimo necesario)

**Oficinista (móvil primero)**
1. **Catálogo:** tarjetas por restaurante (precio desde, porciones, HLP), filtros de zona/presupuesto/modalidad.
2. **Detalle del restaurante:** platos, selector de cantidad, total en vivo, botones *Pedir hoy* · *Pase semanal Bs 135* · *Mensual Bs 510*.
3. **Mis almuerzos:** calendario lun–vie con plato y estado; acciones *Elegir*, *Saltar*, *Reprogramar*; lista de pedidos con estado y avisos.

**Restaurante (cómodo en tablet/PC y celular)**
1. **Menú del día:** platos, porciones, cupo de pases, plato por defecto, botón *Reutilizar de ayer*, marcar *agotado*.
2. **Bandeja:** pedidos del día con *Aceptar/Rechazar*, luego *Listo → Entregado*.
3. **Producción:** "Cocinar hoy: N porciones" desglosado (sueltos vs. pases).
4. **Pases activos** *(deseable)*.

**Admin demo:** reloj simulado, reiniciar datos, atajos para el escenario.

Estilo: limpio, botones grandes, colores de estado (pendiente/confirmado/listo/entregado), todo en español, montos `Bs 27,50`.

## 7. Dependencias y herramientas

- Node.js ≥ 20, npm. `next`, `react`, `typescript`, `gsap`, `@gsap/react`; con el backend: `@supabase/supabase-js`, `zod`.
- Desarrollo: `vitest`, `@playwright/test`, `eslint`, `prettier`.
- Sin servicios externos. Una variable de entorno opcional: `DATABASE_FILE`.
- Scripts previstos: `npm run dev` · `npm run build` · `npm test` · `npm run test:e2e` · `npm run db:seed`.

## 8. Estrategia de implementación

Se construye por **cortes verticales** (cada uno deja algo funcionando y demostrable), con dependencias claras:

| Corte | Contenido | Demuestra |
|---|---|---|
| **0. Base** | Proyecto, `schema.sql`, seed, clock, formato Bs, sesión de demo | La app arranca con datos |
| **1. Catálogo y pedido suelto** | Catálogo, filtros, total, pedido, bandeja, estados | CA-01, 02, 03, 05 |
| **2. Inventario seguro** | Reserva atómica, idempotencia | CA-04, 13 |
| **3. Pase semanal** | Contratar, créditos, calendario, defecto, saltar/reprogramar | CA-06..10, 12 |
| **4. Producción y comisión** | Vista de producción, comisiones, pagos simulados | CA-11, 14, 16 |
| **5. Mensual y cierre** | Mensual con precio pactado, cuotas, aislamiento de datos | CA-15, 17 |
| **6. Calidad y release** | E2E, README, validación, release | CA-18, 19 |

**Reglas de trabajo:** una funcionalidad completa y revisada antes de la siguiente; pull request pequeño por tarea con revisión cruzada; cada PR enlaza los RF/CA que cubre.

## 9. Estrategia de pruebas

| Nivel | Qué se prueba | Herramienta | Criterios |
|---|---|---|---|
| Unitarias (dominio) | Cálculo de total/descuentos, cupos, transiciones de estado, plato por defecto, vencimientos, comisión | Vitest + reloj simulado | CA-02, 05, 06, 08, 09, 15, 16 |
| Servicio + BD en memoria | Atomicidad, idempotencia, UNIQUE de RN7, caducidad/reprogramación | Vitest + proyecto de Supabase de pruebas | CA-04, 07, 10, 12, 13, 14 |
| API | Validación de entradas, permisos por rol, aislamiento | Vitest + pruebas de rutas | CA-17 |
| E2E | Escenario de demo completo | Playwright (móvil 360 px) | CA-01..04, 06, 10, 11, 19 |
| Manual | Usabilidad con 1–2 usuarios reales, instalación en limpio | Lista de verificación | CA-18, 19 |

Cada corrida deja evidencia (salida de consola y capturas) en `docs/05-validacion.md`.

## 10. Riesgos técnicos y mitigación

| Riesgo | Mitigación |
|---|---|
| Complejidad de pases/créditos/semanas | Implementar `pases` después del pedido suelto; reglas puras con muchas pruebas |
| Fechas y huso horario (UTC−4) | Todo pasa por `clock`; guardar fechas como `YYYY-MM-DD` y horas locales de La Paz |
| La clave secreta de Supabase no puede subirse a GitHub | Va solo en `.env.local`; se comparte por privado |
| Demo en vivo falla por estado sucio | `db:seed` y botón de reinicio; ensayo del guion |
| Tres personas editando los mismos archivos | Dividir por módulo (ver tareas), contratos de tipos acordados en el corte 0 |

## 11. Decisiones de plan para revisar en equipo

| ID | Decisión | Propuesta |
|---|---|---|
| T1 | ¿Tailwind o CSS Modules? | CSS Modules (menos configuración) |
| T2 | ¿Playwright en el MVP o solo pruebas de servicio? | 1 flujo E2E del demo; el resto en Vitest |
| T3 | ¿Polling de 5 s o actualización manual? | Polling de 5 s |
| T4 | ¿SQLite local o Supabase? | Supabase (13-dic-2026) |

## 12. Aprobación

| Integrante | Revisó y comprende | Fecha | Comentarios |
|---|---|---|---|
| Julia | ☑ | 2026-12-14 | |
| Leo (`floworks4-eng`) | ☐ | | |
| Vale (`valevaldeza1707-del`) | ☑ | 14-dic-2026 | Revisa las pantallas móviles, el demo y la estrategia E2E. |

> Al aprobar: se escribe `04-tareas.md` (tareas pequeñas con responsable, dependencias y criterio de terminado) y se configura el repositorio GitFlow.
