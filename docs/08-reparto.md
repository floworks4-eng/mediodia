# 08 · Reparto de lo que falta

> **Versión visual, con la rama y el mensaje de commit de cada tarea:** [guia-equipo.pdf](guia-equipo.pdf).
>
> Leo, Julia y Vale: lean este documento completo y marquen cada casilla al terminar (`[x]`), en su propio commit.
> Estado al 13-dic-2026: hay una demo solo frontend (sin backend) en `feature/T01-frontend-demo`, sin PR abierto. La base de datos ya está creada en Supabase. Todos los commits son de una sola persona.

## Quién hace qué

| Persona | GitHub | Letra en `04-tareas.md` | Responsabilidad |
|---|---|---|---|
| Leo | `floworks4-eng` | B | El código difícil: base de datos, API, pedidos, pases, pagos y conexión de la app |
| Julia | `juliapm-prog` | A | Lado restaurante: entrevistas, investigación, especificación, pruebas y pitch |
| Vale | `valevaldeza1707-del` | C | Lado cliente: entrevistas, investigación, especificación, pruebas y pitch |

> **Importante para la nota:** la rúbrica pide aportes reales y que cada persona pueda explicar cualquier parte del proyecto. Por eso Julia y Vale tienen tareas de código (J6, V6 y cuatro técnicas cada una), y las tres personas deben entender la demo completa.

## Orden (no saltar el paso 1)

1. Leo abre el PR `feature/T01-frontend-demo` → `develop`. Julia o Vale lo revisa y lo aprueba. Se integra.
2. Recién entonces Julia y Vale crean sus ramas desde `develop`. Así todas las ramas tienen los documentos actuales.
3. Cada tarea es una rama y un PR. Lo revisa otra persona.

## Tareas de código

Leo toma las difíciles; Julia y Vale, cuatro cada una. Si alguien no sabe cómo hacer la suya, se sienta con Leo, pero escribe en su computadora y el commit sale de su cuenta.

La base de datos (T02) ya está creada en Supabase: ver `supabase/migrations/`.

**Orden:**

1. La base ya está creada. Leo abre el PR de la demo (T01) y una de las dos lo aprueba. Vale: T03.
2. Con el PR unido. Julia: T04 · Vale: T52 · Leo: T05 y la API.
3. Con la API lista. Julia: T40 y T42 · Leo: pedidos seguros y pases.
4. Con la app conectada (T84). Vale: T60 y T61 · Leo: pagos, permisos y T84.
5. Todo unido y probado. Julia y Leo: T66.

Antes de cada PR: `npm run lint` y `npm test` deben pasar. PR hacia `develop` y revisión de Leo.

### Leo (las difíciles)

- [x] **T05 · Sesión por rol.** Saber si entra un oficinista o un restaurante. Commit: `feat(sesion): agrega sesión por rol (T05)`
- [x] **T10 · T12 · T14 · T15 · API principal.** Catálogo, carta, pedidos y bandeja hablando con la base. Commit: `feat(api): agrega catálogo, carta y pedidos (T10, T12, T14, T15)`
- [x] **T16 · T20 · T21 · Pedidos seguros.** Que no se venda dos veces la última porción ni se duplique un pedido. Commit: `feat(pedidos): evita sobreventa y duplicados (T16, T20, T21)`
- [x] **T30 a T33 · Pase semanal.** Contratar, elegir plato, saltar un día y respetar la hora límite. Commit: `feat(pases): implementa pase semanal (T30-T33)`
- [x] **T41 · T43 · T44 · T50 · Pagos y mensual.** Pagos simulados, precios del restaurante y suscripción mensual. Commit: `feat(pagos): agrega pagos, precios y mensual (T41, T43, T44, T50)`
- [x] **T52 · Permisos.** Que nadie vea los pedidos de otra persona o de otro restaurante. Commit: `feat(seguridad): aísla los datos por rol (T52)`
- [x] **T84 · Conectar la app.** Que las pantallas usen la base en lugar del navegador. Commit: `feat(frontend): conecta las pantallas a la API (T84)`

### Julia

- [ ] **T04 · Llenar la base de datos.** Meter en la base los restaurantes y platos que ya se ven en la demo.
  - `npm install @supabase/supabase-js` y `npm install -D tsx`. Copia `.env.example` como `.env.local`; pide a Leo la clave secreta por privado.
  - Crea `src/db/seed.ts`: lee `src/data/semilla.ts` y guarda con `upsert`.
  - En `package.json`: `"db:seed": "tsx --env-file=.env.local src/db/seed.ts"`. Córrelo dos veces.
  - Columnas nuevas: `restaurante.historial` (copia el de la semilla) y `orden` (se llena sola: inserta en el mismo orden). Primero restaurantes, luego platos y al final `plato_defecto_id`; `porciones_disp` igual a `porciones_total`.
  - Antes: PR del backend unido. Rama: `feature/T04-datos-demo`. Commit: `feat(datos): carga datos de demostración en la base (T04)`
- [ ] **T40 · Cocinar hoy.** Calcular cuántas porciones de cada plato debe preparar el restaurante.
  - La cuenta ya existe: `produccion()` en `src/domain/operaciones.ts`.
  - Crea la dirección `app/api/produccion/route.ts` que la use con la base.
  - Agrega una prueba: pedidos + pases = total.
  - La API ya está (ver [10-backend.md](10-backend.md)): usa `leer(rpc)` de `src/server/datos.ts`. Rama: `feature/T40-produccion`. Commit: `feat(negocio): agrega la producción del día (T40)`
- [ ] **T42 · Comisión de mediodía.** Guardar cuánto gana la plataforma cuando un pedido se entrega.
  - La fórmula ya existe: `comision()` en `src/domain/precios.ts`.
  - Al marcar “entregado”, guarda la comisión en la base.
  - Prueba: pase semanal de Bs 27 → Bs 2,16.
  - La API ya está. Hoy la tabla `comision` no se llena: agrégalo en una migración nueva y en `src/server/filas.ts`. Rama: `feature/T42-comision`. Commit: `feat(negocio): registra la comisión al entregar (T42)`
- [ ] **T66 · Publicar la versión 1.0.0.** Sacar la versión final que se presenta. Hazlo sentada con Leo.
  - Rama `release/v1.0.0` desde `develop`.
  - Corre `npm test` y `npm run build`; PR hacia `main`.
  - Después de unir: etiqueta `v1.0.0` y une también a `develop`.
  - Antes: Todo lo demás unido. Rama: `release/v1.0.0`. Commit: `chore(release): publica v1.0.0 (T66)`

### Vale

- [ ] **T03 · Piezas base.** Dos piezas pequeñas que usa todo el sistema: el reloj y los mensajes de error.
  - Crea `src/lib/reloj.ts`: da la hora real o una simulada para la demo.
  - Crea `src/lib/errores.ts`: errores con un mensaje claro.
  - Prueba en `tests/unit/base.test.ts`. El formato Bs ya existe.
  - Antes: PR de la demo unido. Rama: `feature/T03-piezas-base`. Commit: `feat(base): agrega reloj y errores del sistema (T03)`
- [ ] **T52 · Revisar los datos que llegan.** Que el sistema rechace datos mal escritos (por ejemplo, 0 porciones).
  - Instala `npm install zod`.
  - Crea `src/lib/validacion.ts`: pedido (1 a 10 porciones, recoger o entrega) y plato (nombre y precio).
  - Prueba con datos malos: deben fallar.
  - Antes: T03. Rama: `feature/T52-validacion`. Commit: `feat(seguridad): valida los datos de entrada (T52)`
- [ ] **T60 · Botón de demo con la base.** Que “Reiniciar” y el cambio de hora funcionen con la base de datos.
  - El botón ya existe: `src/components/ui/DemoControl.tsx`.
  - Crea `app/api/demo/route.ts` para reiniciar y cambiar la hora.
  - Prueba: reiniciar deja los datos como al inicio.
  - La app ya llama a `POST /api/demo` con `{dia, hora}` (cambiar el reloj) y a `DELETE /api/demo` (reiniciar). Rama: `feature/T60-panel-demo`. Commit: `feat(demo): reinicia datos y cambia la hora desde la API (T60)`
- [ ] **T61 · Grabar la prueba completa.** Una prueba que repite sola los clics de la demo. Se graba, casi sin escribir.
  - `npm install -D @playwright/test` y `npx playwright install chromium`.
  - Con la app encendida: `npx playwright codegen localhost:3000/app`. Haz el recorrido.
  - Pega lo grabado en `tests/e2e/demo.spec.ts` y corre `npx playwright test tests/e2e`.
  - La app ya está conectada. Rama: `feature/T61-prueba-demo`. Commit: `test(e2e): cubre el escenario de la demo (T61)`

## Julia (restaurante)

- [ ] **J1. Primer PR:** poner tu nombre y usuario en `README.md` y en `docs/04-tareas.md` (letra A). Leer la especificación y el plan técnico, y firmar en la sección 14 y en la sección 12.
- [ ] **J2. Entrevistar a 1 o 2 restaurantes** y llenar tu parte de `docs/entrevistas.md`.
- [ ] **J3. Verificar datos del pitch:** comisiones de apps, precios de sistemas y la informalidad (82,2 %) en la fuente oficial de la OIT. Corregir `docs/07-pitch.md`.
- [ ] **J4. Especificación:** reescribir la sección 5 (Alcance) con tres listas: funciona hoy, pendiente (backend) y fuera. Actualizar los requisitos del restaurante (RF-20 a RF-25) para que coincidan con `/negocio`.
- [ ] **J5. Pruebas:** instalar la app desde cero con el `README.md` y llenar tus filas de `docs/05-validacion.md`.
- [ ] **J6. Código (pequeña):** ajustar en `src/data/semilla.ts` nombres, platos o precios según las entrevistas. Comprobar con `npm test`.
- [ ] **J7. Demo Day:** preparar las secciones 06, 07 y 08 de la página (precios, restaurantes y negocio), sus preguntas posibles y capturas de respaldo por si falla la demo.

## Vale (cliente)

- [x] **V1. Primer PR:** poner tu nombre y usuario en `README.md` y en `docs/04-tareas.md` (letra C). Leer la especificación y el plan técnico, y firmar en la sección 14 y en la sección 12.
- [ ] **V2. Entrevistar a 2 oficinistas**, llenar tu parte de `docs/entrevistas.md` y proponer la zona piloto (decisión D5).
- [ ] **V3. Investigar competidores:** viandas, suscripciones y vales de comida en La Paz, también en Facebook e Instagram. Confirmar o corregir la frase "nadie ofrece pase semanal" en `docs/01-enfoque-canvas-competencia.md` y `docs/07-pitch.md`.
- [ ] **V4. Especificación:** actualizar los requisitos del cliente (RF-01 a RF-11) y sus criterios de aceptación para que coincidan con `/app` (restaurantes, carta y carrito).
- [ ] **V5. Pruebas en celular:** llenar tus filas de `docs/05-validacion.md` y la lista de accesibilidad.
- [ ] **V6. Código (pequeña):** corregir en `src/data/pitch.ts` los datos que cambien con tus hallazgos o los de Julia. Comprobar con `npm test`.
- [ ] **V7. Demo Day:** preparar las secciones de apertura, 01 a 05 de la página, el guion de la demo en vivo y sus preguntas posibles.

## Las tres personas

- [ ] Probar la app con 1 persona real y anotar qué cambiar (T65).
- [ ] Ensayar dos veces los 15 minutos con cronómetro (T74).
- [ ] Cada persona explica en voz alta: el problema, SDD, GitFlow y por qué se eligió la tecnología.

## Cómo hacer un commit

### Desde la web de GitHub (lo más fácil, para documentos)

1. Entra a https://github.com/floworks4-eng/mediodia con tu cuenta.
2. Arriba a la izquierda elige la rama `develop`.
3. Abre el archivo y pulsa el lápiz.
4. Haz los cambios y pulsa **Commit changes**.
5. Elige **Create a new branch**, con un nombre como `feature/J1-datos-julia`, y confirma.
6. Abre el **Pull Request** hacia `develop` y pide revisión a otra persona.

### Desde la computadora (para código y para probar la app)

```bash
git clone https://github.com/floworks4-eng/mediodia.git
```
```bash
cd mediodia
```
```bash
git config user.name "Tu nombre"
```
```bash
git config user.email "tu-correo-de-github"
```
```bash
git checkout develop
```
```bash
git checkout -b feature/J2-entrevistas
```

Edita los archivos y guarda el trabajo:

```bash
git add .
```
```bash
git commit -m "docs(entrevistas): agrega entrevista a restaurante (J2)"
```
```bash
git push -u origin feature/J2-entrevistas
```

Para ver la app (necesitas Node.js 20 o más):

```bash
npm install
```
```bash
npm run dev
```

Abre http://localhost:3000 (presentación), `/app` (cliente) y `/negocio` (restaurante).

## Reglas

- Cada persona hace sus commits desde **su** cuenta.
- No inventar entrevistas ni datos: si algo no se pudo comprobar, se escribe "sin verificar".
- No publicar nombres completos ni teléfonos de las personas entrevistadas sin su permiso.

> **Decisiones del equipo:** nombre definitivo **Mediodía** y zona piloto **Centro de La Paz**.
