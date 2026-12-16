# 04 · Tareas (TASKS)

**A = Julia** (@juliapm-prog) · Lado restaurante

> **Estado:** **vigente** — deriva de `02-especificacion.md` y `03-plan-tecnico.md`. La columna de estado refleja la versión entregada.
> **Responsables:** Leo (`floworks4-eng`, letra B), Julia (`juliapm-prog`, letra A) y Vale (`valevaldeza1707-del`, letra C). En las tareas nuevas se usa el nombre y usuario correspondientes.
> **Reparto vigente (13-dic-2026):** quién hace cada tarea pendiente está en [08-reparto.md](08-reparto.md); si difiere de la columna "Resp.", vale el reparto.
> **Actualizar este archivo cuando cambie el estado de una tarea** (parte del proceso SDD real, no al final).

---

## 1. Reparto y filosofía

Cada integrante es dueño de **un área vertical** (lógica + pantalla + pruebas), de modo que los tres escriben código de negocio, interfaz y pruebas, y los tres pueden explicar su parte.

| Integrante | Área | Responsabilidad principal | Revisa a |
|---|---|---|---|
| **A** | **Lado restaurante** | Menú del día, bandeja de pedidos, producción, comisiones, panel | B |
| **B** | **Núcleo transaccional** | Esquema de datos, inventario atómico, idempotencia, pases/créditos/calendario (servicio), pagos simulados | C |
| **C** | **Lado cliente** | Catálogo, detalle, pedir, Mis almuerzos (calendario), avisos, reloj/admin, pruebas E2E | A |

**Tareas compartidas:** configuración del repositorio, README, validación y guion del demo (ver bloque 7).
**Regla de revisión:** todo PR lo aprueba **otra persona** (rotación A→B→C→A) y, si es posible, una segunda.

## 2. Flujo de trabajo (GitFlow)

- Ramas permanentes: `main` (estable, etiquetada) y `develop` (integración).
- Ramas de trabajo: `feature/T<id>-descripcion-corta` desde `develop`; `release/v1.0.0` desde `develop`; `hotfix/*` solo si hace falta.
- **Un PR por tarea** hacia `develop`, con la plantilla: qué hace, RF/CA que cubre, cómo probarlo, capturas si hay UI.
- **Commits pequeños** con mensaje convencional: `feat(pedidos): crea pedido suelto con idempotencia (T12)`.
- Protección sugerida: `main` y `develop` exigen PR + 1 aprobación + pruebas en verde.
- Cada integrante debe tener **commits y PR propios y revisiones hechas** (se usa como evidencia en la defensa).

## 3. Definición de terminado (DoD) para cualquier tarea

1. Cumple su **criterio de verificación** (columna "Cómo se comprueba").
2. Tiene **pruebas** (unitarias o de servicio) cuando contiene reglas de negocio.
3. `npm run lint`, `npm test` y `npm run build` pasan.
4. PR revisado y aprobado por otra persona; la rama se integra en `develop`.
5. Estado actualizado en este archivo y, si cambió algo de alcance, actualizadas la especificación o el plan.

**Tamaños:** S ≈ 1–2 h · M ≈ 2–4 h · L ≈ 4–8 h (si una tarea L crece, se parte).

---

## 4. Lista de tareas

Estados: ☐ pendiente · 🔄 en curso · ✅ terminada. **Dep.** = tareas que deben estar integradas antes.

### Bloque 0 — Repositorio y base (Corte 0)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T00 | Crear repositorio en GitHub, invitar a los otros dos como colaboradores, ramas `main`/`develop`, `.gitignore`, plantilla de PR, subir `docs/` | Proceso | GitHub | — | Los tres clonan y ven `develop` con la carpeta `docs/` | A | S | ☑ |
| T01 | Inicializar proyecto Next.js + TypeScript, ESLint, Prettier, Vitest, scripts del plan, estructura de carpetas | RNF-03, 09 | Proyecto | T00 | `npm install && npm run dev` abre una página; `npm test` ejecuta una prueba de ejemplo | A | M | en revisión |
| T02 | Tablas en Supabase (Postgres) con restricciones y seguridad por fila | RNF-04, RN7, RN8 | `supabase/migrations` | T01 | Las 11 tablas existen en el proyecto y todas tienen seguridad activada | B | M | hecho |
| T03 | Servicios base: `clock` (real + simulado), formato `Bs`, ids, errores de dominio, tipos compartidos | RNF-07, RN2 | `src/lib`, `src/domain` | T01 | Pruebas: formato `Bs 27,50`; reloj simulado devuelve la hora fijada | C | S | ☐ |
| T04 | Datos de demostración (`db:seed`): 4 restaurantes, 6 oficinistas, 1 admin, menús de la semana | RF-36, P6 | `src/db/seed` | T02 | `npm run db:seed` deja datos visibles; se puede repetir sin errores | B | M | ☑ |
| T05 | Sesión simple por rol (usuarios de demo), layout base y navegación por rol | RF-37, RNF-06 | `app/`, `src/lib/session` | T03, T04 | Entrar como oficinista o restaurante muestra su menú; ruta ajena responde "no autorizado" | C | M | ☑ |

### Bloque 1 — Catálogo y pedido suelto (Corte 1)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T10 | Repositorio y servicio de **catálogo** + API con filtros (zona, presupuesto, modalidad) | RF-01, 02 | `repositories`, `services/catalogo`, `api` | T04 | Prueba: CA-01 (filtro ≤ Bs 30 y recoger) | C | M | ☑ |
| T11 | Pantalla **catálogo** y **detalle del restaurante** con cantidad y total en vivo | RF-01..03 | `app/(cliente)` | T10, T05 | Manual en 360 px: total Bs 65 para 2 platos + entrega (CA-02) | C | M | ☑ |
| T12 | **Menú del día** del restaurante: servicio + API (publicar platos, porciones, cupo de pases, plato por defecto, reutilizar ayer, marcar agotado) | RF-20..22, RN10 | `services/menu`, `api` | T04 | Pruebas: publicar, reutilizar, agotar; plato por defecto válido | A | M | ☑ |
| T13 | Pantalla **panel: menú del día** | RF-20..22 | `/negocio/carta` | T12, T05 | Manual: un restaurante publica y el cliente lo ve en el catálogo | A | M | ☑ |
| T14 | Servicio y API de **pedido suelto**: crear (`pendiente`), validar HLP, calcular total, cancelar mientras `pendiente` | RF-04, 12, RN2 | `services/pedidos`, `api` | T10, T12 | Pruebas: total CA-02; HLP vencida rechaza; cancelar | B | M | ◐ sin hora límite |
| T15 | **Bandeja** del restaurante: aceptar/rechazar, listo, entregado (estados) + avisos al cliente | RF-23, 24, 10 | `services/pedidos`, `app/(restaurante)/panel/bandeja` | T14 | Prueba de estados válidos; manual: CA-03 con cambios visibles al cliente | A | L | ☑ |
| T16 | **Vencimiento** automático a los 10 min (evaluación en consulta + `/api/tick`) y aviso | RF-31, RN5 | `services/pedidos`, `lib/clock` | T14, T03 | Prueba con reloj simulado: CA-05 | B | S | ☑ |
| T17 | **Avisos en la app** (lista, no leídos, polling 5 s) | RF-10 | `services/avisos`, `app/(cliente)` | T15 | Manual: al aceptar/rechazar/vencer aparece el aviso al cliente | C | M | ☑ |

### Bloque 2 — Inventario seguro (Corte 2)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T20 | **Inventario atómico** (función de Postgres): descontar al aceptar, devolver al cancelar/rechazar/saltar | RF-30, RN1, RNF-05 | `services/inventario` | T14 | Prueba de concurrencia: dos aceptaciones por 1 porción → una sola (CA-04) | B | L | ☑ |
| T21 | **Idempotencia** de pedidos y pagos por `idempotency_key` | RF-33, RN8 | `services/pedidos`, `pagos` | T14 | Prueba: doble envío = un pedido (CA-13) | B | S | ☑ |
| T22 | UI: botón con bloqueo contra doble toque + mensaje "agotado" claro | RF-30, 33 | `app/(cliente)` | T11, T20, T21 | Manual: doble toque no duplica; "agotado" se muestra | C | S | ☑ |

### Bloque 3 — Pase semanal (Corte 3)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T30 | Reglas puras de **pase semanal**: fechas lun–vie, feriados, precio pactado, descuento (RN0, 6, 13, 14) | RF-05, RN0, 6, 13, 14 | `src/domain/pases` | T03 | Pruebas: CA-06 (Bs 135, 5 créditos) | B | M | ◐ sin feriados |
| T31 | **Contratar pase** (transacción): validar RN7, RN10 (cupo), crear créditos, reservar porciones, registrar pago simulado | RF-05, RN7, 9, 10 | `services/pases`, `api` | T30, T20 | Pruebas: CA-06, CA-07, CA-12 | B | L | ☑ |
| T32 | **Calendario** del cliente: elegir plato, **plato por defecto** a la HLP, estados de crédito | RF-07, 08, 32, RN3 | `services/calendario` | T31 | Pruebas: CA-08, CA-09 | B | M | ☑ |
| T33 | **Saltar y reprogramar** (HLS, cupo, caducidad semanal) | RF-09, RN4 | `services/calendario` | T32 | Pruebas: CA-10 y caducidad (P2) | B | M | ☑ |
| T34 | UI **contratar pase** (detalle del restaurante) | RF-05 | `app/(cliente)/restaurante/[id]` | T31, T11 | Manual: pasa de detalle → pase contratado → calendario | C | M | ☑ |
| T35 | UI **Mis almuerzos**: calendario lun–vie, elegir/saltar/reprogramar, pedidos y estados | RF-07..10 | `app/(cliente)/mis-almuerzos` | T32, T33, T17 | Manual: CA-09, CA-10 visibles en pantalla | C | L | ☑ |

### Bloque 4 — Producción, pagos y comisión (Corte 4)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T40 | **Vista de producción**: servicio + pantalla (sueltos confirmados + créditos por plato) | RF-25 | `services/produccion`, `app/(restaurante)/panel/produccion` | T15, T32 | Prueba: 6 + 12 = 18 desglosado (CA-11) | A | M | ☑ |
| T41 | **Pagos simulados** (QR/transferencia/efectivo), estados y registro; fallo suspende la semana siguiente | RF-34, RN9 | `services/pagos` | T31 | Prueba: CA-14 | B | M | ☑ |
| T42 | **Comisión** al entregar: cálculo por tipo de compra y registro | RF-35, RN12 | `services/comisiones` | T15, T31 | Prueba: Bs 27 × 8 % = Bs 2,16 (CA-16) | A | S | ☑ |
| T43 | Panel del restaurante: **pases activos e ingreso comprometido** y resumen de comisión | RF-27 (D), 35 | `app/(restaurante)/panel/pases` | T40, T42 | Manual: coincide con los datos de demo | A | M | ☑ |
| T44 | **Precios del restaurante** (pase/mensual, descuentos) con efecto solo en contrataciones futuras | RF-26, RN0 | `services/menu`, UI panel | T31 | Prueba: cambio de precio no altera un pase vigente | A | M | ☑ |

### Bloque 5 — Mensual y seguridad (Corte 5)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T50 | **Suscripción mensual** (4 semanas), pago único o en 4 cuotas semanales, precio pactado y revisión al renovar | RF-06, RN0, 9 | `services/pases` | T31, T41, T44 | Pruebas: CA-15, cuota fallida suspende la semana siguiente | B | L | ☑ |
| T51 | UI **contratar mensual** y ver renovación/precio | RF-06 | `app/(cliente)` | T50, T34 | Manual: se muestra precio pactado y nuevo precio al renovar | C | M | ☑ |
| T52 | **Aislamiento y permisos** por rol en API y páginas; validación Zod de todas las entradas | RNF-06 | `api`, `lib/session` | T05, T15, T31 | Pruebas: CA-17 (nadie ve datos ajenos) | A | M | ☑ |
| T53 | Historial de pedidos y gasto acumulado del cliente *(deseable)* | RF-11 | `app/(cliente)` | T35 | Manual | C | S | ☑ |

### Bloque 6 — Admin demo, calidad y release (Corte 6)

| ID | Tarea | Req. | Componentes | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T60 | **Panel admin demo**: fijar fecha/hora simulada, reiniciar datos, feriados | RF-36, RN6 | `app/admin` | T03, T04 | Manual: reiniciar deja el estado inicial; cambiar hora dispara HLP | C | M | ◐ sin feriados |
| T61 | **E2E Playwright** del escenario de demo (móvil 360 px) | CA-01..04, 06, 10, 11, 19 | `tests/e2e` | T35, T40, T22 | `npm run test:e2e` pasa de punta a punta | C | L | ☑ |
| T62 | Revisión de **responsive y accesibilidad básica** (contraste, etiquetas, 360 px) | RNF-01, 08, CA-19 | UI | T35, T43 | Lista de verificación firmada en validación | A | M | ☑ |
| T63 | **README**: producto, integrantes, tecnologías, instalación en ≤ 3 comandos, usuarios de demo | RNF-03, CA-18 | `README.md` | T04 | Una persona ajena instala siguiendo solo el README | A | S | ☑ |
| T64 | **Documento de validación**: matriz CA→prueba→resultado→evidencia; errores hallados y corregidos | Validación | `docs/05-validacion.md` | T61 | Todas las filas CA-01..19 con resultado y evidencia | B | M | 🔄 |
| T65 | **Prueba con usuarios reales** (1–2 oficinistas y 1 restaurante) y registro de comentarios | Validación | `docs/entrevistas.md` | T35, T43 | Notas con mejoras aplicadas o registradas | todos | M | ☐ |
| T66 | **Release**: rama `release/v1.0.0`, congelar cambios, correcciones finales, merge a `main` y `develop`, tag `v1.0.0` | Proceso | Git | T61..T65 | Tag visible en GitHub; app instala desde `main` | A | S | ☑ |

### Bloque 7 — Presentación (todos)

| ID | Tarea | Req. | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|
| T70 | Guion de **Elevator Pitch** (2 min) con historia y nombre/identidad del producto | Defensa | T00 | Ensayo dentro del tiempo | A (lidera), todos | S | 🔄 |
| T71 | Explicación del **proceso SDD + GitFlow** (3 min) con repositorio abierto | Defensa | T66 | Cada uno explica una fase | B (lidera), todos | S | ☐ |
| T72 | **Live demo** (6 min) del escenario CA-01 → 02 → 06 → 10 → 03 → 11 → 04 | Defensa | T61, T60 | Ensayo cronometrado sin fallos | C (lidera), todos | M | ☐ |
| T73 | **Validación y futuro** (2 min) + preparación de preguntas por integrante | Defensa | T64 | Cada uno responde sobre código, tecnología, SDD y GitFlow | todos | S | ☐ |
| T74 | **Ensayo completo** en 15 min y plan B si falla el demo (video corto o capturas) | Defensa | T70..T73 | Dos ensayos a tiempo | todos | M | ☐ |

### Bloque 8 — Marca y frontend de demostración (v0.1, sin backend)

| ID | Tarea | Req. | Comp. | Dep. | Cómo se comprueba | Resp. | Tam. | Est. |
|---|---|---|---|---|---|---|---|---|
| T80 | Tokens de marca en CSS global, tipografía Inter, favicon, logo e isotipo como componentes | Marca | `app/globals.css`, `src/components/marca` | T01 | Colores y logo iguales a `docs/06-branding.md` | C | S | en revisión |
| T81 | Landing con GSAP: precarga del sol, hero, sección fija del reloj, modelos, pasos horizontales, restaurantes, cierre | Pitch | `src/components/landing` | T80 | Se ve fluida en 360 px y en escritorio; con "reducir movimiento" se ve fija | C | L | en revisión |
| T82 | App del oficinista sin backend (v0.3): restaurantes, carta, carrito con hoja inferior, seguimiento con el sol, pedidos y pase; estilo *liquid glass* | RF-01..09 | `app/app`, `src/components/cliente`, `src/store`, `src/domain` | T80 | Pedir 2 platos, confirmar y ver el seguimiento en 360 px; `npm test` pasa | C | L | en revisión |
| T85 | Sistema del restaurante (v0.3): resumen con métricas, tablero de pedidos con Flip, carta y stock, clientes y pases, finanzas con CSV | RF-20..25, RF-35 | `app/negocio`, `src/components/negocio`, `src/domain/metricas.ts` | T82 | Aceptar un pedido del cliente y ver cómo cambian las métricas; cierre CSV cuadra con las ventas (prueba) | A | L | en revisión |
| T86 | Datos ficticios (8 restaurantes) y pedidos simulados con las reglas del dominio | RF-36 | `src/data/semilla.ts`, `src/domain/simulacion.ts` | T82 | Prueba: la semilla nunca deja porciones negativas | B | M | en revisión |
| T87 | Página principal como pitch: por qué mediodía, datos con fuente, por qué de los precios y modelo de ingresos con GSAP | Defensa | `src/components/landing`, `src/data/pitch.ts`, `src/domain/proyeccion.ts`, `docs/07-pitch.md` | T81 | Cada cifra tiene fuente; la proyección tiene pruebas; se recorre en 2 minutos | A (lidera), todos | L | en revisión |
| T83 | Revisión de accesibilidad y rendimiento (contraste, teclado, `prefers-reduced-motion`, peso) | RNF-01, RNF-02, RNF-08 | Todo el frontend | T81, T82 | Lista de verificación en `docs/05-validacion.md` | A | S | ☑ |
| T84 | Conectar el frontend a la API real cuando exista (reemplazar `src/store` por llamadas a `api/`) | Integración | `src/store` | T14, T31 | Mismas pantallas funcionando con SQLite | B | M | ☑ |

> Esta primera versión se adelantó para validar la experiencia con usuarios antes del backend. La lógica de `src/domain` ya tiene pruebas y la reutilizarán T14, T20 y T31.

---

## 5. Dependencias y ruta crítica

```
T00 → T01 → T02 → T04 → T10 → T14 → T20 → T31 → T32 → T33 → T35 → T61 → T66
                    └→ T12 → T13        └→ T21          └→ T41 → T50
T01 → T03 → T05 → T11 → T22                T30 ─────────┘
T14 → T15 → T40 · T42 · T17
```

**Ruta crítica (no se puede retrasar):** T00 → T01 → T02/T04 → T14 → T20 → T31 → T32/T33 → T35 → T61 → T66.
Mientras B construye el núcleo (T20–T33), A avanza el lado restaurante (T12–T15, T40–T44) y C la interfaz del cliente (T10–T11, T17, T22), con **contratos de tipos acordados en el Bloque 0** para no bloquearse.

## 6. Carga por integrante (equilibrio)

| | Tareas | Mezcla |
|---|---|---|
| **A** | T00, T01, T12, T13, T15, T40, T42, T43, T44, T52, T62, T63, T66 (+T70) | Backend + UI restaurante + proceso |
| **B** | T02, T04, T14, T16, T20, T21, T30–T33, T41, T50, T64 (+T71) | Backend/transaccional + datos + validación |
| **C** | T03, T05, T10, T11, T17, T22, T34, T35, T51, T53, T60, T61 (+T72) | UI cliente + sesión + E2E |
| **Todos** | T65, T73, T74 | Usuarios reales, preguntas y ensayo |

## 7. Plan de integración

1. **Fin del Bloque 0:** los tres tienen el proyecto corriendo y una sesión de 30 min para acordar tipos y contratos de API (queda anotado en el PR de T03).
2. **Integración continua en `develop`:** cada PR pequeño; si dos ramas tocan el mismo archivo, se coordina antes por chat y se hace *rebase* de `develop` frecuente.
3. **Revisión cruzada** al cierre de cada bloque: una demo corta de 10 min por área frente al equipo.
4. **Congelamiento:** al terminar el Bloque 5, se crea `release/v1.0.0`; solo se aceptan correcciones.
5. **Si se atrasa algo:** se recortan primero los *deseables* (RF-11, RF-27, WhatsApp opcional); nunca la ruta crítica.

## 8. Registro de avance

| Fecha | Quién | Qué cambió | Tareas |
|---|---|---|---|
| 07-dic-2026 | Leonardo | Base Next.js + TypeScript + Vitest, marca, landing con GSAP y app de demo sin backend con dominio probado (14 pruebas) | T01, T80–T82 |
| 08-dic-2026 | Leonardo | Cambio de alcance v0.3: el cliente elige restaurante y carta (carrito), sistema de gestión para el restaurante, restaurantes ficticios; corrección de las animaciones del sol (22 pruebas) | T82, T85, T86 |
| 13-dic-2026 | Leonardo | Página principal convertida en pitch con datos de Bolivia y Latinoamérica, por qué de los precios y proyección de ingresos 2027–2030 (25 pruebas) | T87 |
