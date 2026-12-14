# 08 · Reparto de lo que falta

> **Versión visual, con la rama y el mensaje de commit de cada tarea:** [guia-equipo.pdf](guia-equipo.pdf).
>
> Leo, Julia y Vale: lean este documento completo y marquen cada casilla al terminar (`[x]`), en su propio commit.
> Estado al 13-dic-2026: hay una demo solo frontend (sin backend) en `feature/T01-frontend-demo`, sin PR abierto. Todos los commits son de una sola persona.

## Quién hace qué

| Persona | GitHub | Letra en `04-tareas.md` | Responsabilidad |
|---|---|---|---|
| Leo | `floworks4-eng` | B | Todo lo técnico: base de datos, backend, programación y release |
| Julia | `juliapm-prog` | A | Lado restaurante: entrevistas, investigación, especificación, pruebas y pitch |
| Vale | `valevaldeza1707-del` | C | Lado cliente: entrevistas, investigación, especificación, pruebas y pitch |

> **Importante para la nota:** la rúbrica pide aportes reales y que cada persona pueda explicar cualquier parte del proyecto. Por eso Julia y Vale tienen una tarea pequeña de código, y las tres personas deben entender la demo completa.

## Orden (no saltar el paso 1)

1. Leo abre el PR `feature/T01-frontend-demo` → `develop`. Julia o Vale lo revisa y lo aprueba. Se integra.
2. Recién entonces Julia y Vale crean sus ramas desde `develop`. Así todas las ramas tienen los documentos actuales.
3. Cada tarea es una rama y un PR. Lo revisa otra persona.

## Leo (técnico)

- [ ] Abrir el PR a `develop` y conseguir una revisión.
- [ ] Base de datos SQLite: esquema, restricciones y datos de demo (T02, T04).
- [ ] Servicios base y sesión por rol (T03, T05).
- [ ] API de catálogo, carta, pedidos y bandeja (T10, T12, T14, T15).
- [ ] Sin sobreventa, sin doble pedido y vencimiento a los 10 min (T16, T20, T21).
- [ ] Pases: contratar, elegir, saltar y reprogramar (T30–T33).
- [ ] Producción, pagos simulados, comisión y mensual (T40–T44, T50).
- [ ] Permisos por rol y validación de entradas (T52).
- [ ] Conectar las pantallas a la API (T84).
- [ ] Panel de demo y prueba E2E (T60, T61).
- [ ] Release `v1.0.0` (T66).

## Julia (restaurante)

- [ ] **J1. Primer PR:** poner tu nombre y usuario en `README.md` y en `docs/04-tareas.md` (letra A). Leer la especificación y el plan técnico, y firmar en la sección 14 y en la sección 12.
- [ ] **J2. Entrevistar a 1 o 2 restaurantes** y llenar tu parte de `docs/entrevistas.md`.
- [ ] **J3. Verificar datos del pitch:** comisiones de apps, precios de sistemas y la informalidad (82,2 %) en la fuente oficial de la OIT. Corregir `docs/07-pitch.md`.
- [ ] **J4. Especificación:** reescribir la sección 5 (Alcance) con tres listas: funciona hoy, pendiente (backend) y fuera. Actualizar los requisitos del restaurante (RF-20 a RF-25) para que coincidan con `/negocio`.
- [ ] **J5. Pruebas:** instalar la app desde cero con el `README.md` y llenar tus filas de `docs/05-validacion.md`.
- [ ] **J6. Código (pequeña):** ajustar en `src/data/semilla.ts` nombres, platos o precios según las entrevistas. Comprobar con `npm test`.
- [ ] **J7. Demo Day:** preparar las secciones 06, 07 y 08 de la página (precios, restaurantes y negocio), sus preguntas posibles y capturas de respaldo por si falla la demo.

## Vale (cliente)

- [ ] **V1. Primer PR:** poner tu nombre y usuario en `README.md` y en `docs/04-tareas.md` (letra C). Leer la especificación y el plan técnico, y firmar en la sección 14 y en la sección 12.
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
