# 06 · Branding y animación del logo

> **Estado:** v0.1 · Paleta A (tinta y sol) elegida por el equipo. Nombre: **mediodía** (nombre de trabajo).

## 1. Idea de marca

- **Promesa:** tu almuerzo, asegurado.
- **Personalidad:** simple, confiable, cálida sin ser infantil. Producto, no folleto.
- **Símbolo:** un punto amarillo, el sol del mediodía, que acompaña al nombre en minúsculas.
- **Principio de diseño:** casi todo es blanco y negro; el amarillo aparece solo donde hay que mirar (logo, estado activo, un llamado a la acción).

## 2. Logo

Isotipo: un sol de línea simple (círculo amarillo con contorno y 8 rayos redondeados), estilo minimalista tipo Notion. Logotipo: el sol a la izquierda y la palabra "mediodía" en minúsculas, tipografía sans geométrica de peso medio.

| Archivo | Uso |
|---|---|
| `public/brand/logo-claro.png` | Logotipo sobre fondo claro (versión final de referencia) |
| `public/brand/logo-oscuro.png` | Logotipo sobre fondo oscuro |
| `public/brand/isotipo.png` | Isotipo final de referencia |
| `public/brand/isotipo.svg` | Isotipo vectorial: favicon, icono de app, animación |
| `public/brand/logo.svg` | Logotipo vectorial (el texto usa Inter; el PNG es el exacto) |

Reglas: respetar un margen libre equivalente al diámetro del sol; no cambiar los colores; sobre fondo oscuro, los rayos pasan a `--sol` y el texto a `--papel`.

## 3. Colores

| Token | Hex | Uso |
|---|---|---|
| `--sol` | `#FFB400` | Acento: punto del logo, estados activos, un CTA por pantalla |
| `--tinta` | `#111111` | Texto principal, botón primario |
| `--papel` | `#FAFAF8` | Fondo de página |
| `--blanco` | `#FFFFFF` | Tarjetas |
| `--gris` | `#6B6B66` | Texto secundario |
| `--linea` | `#E5E5E0` | Bordes y separadores |
| `--ok` | `#2E7D32` | Pedido confirmado |
| `--alerta` | `#B3261E` | Error, agotado, vencido |

Contraste: `--tinta` sobre `--papel` y `--sol` pasa AA. Texto blanco sobre `--sol` **no** pasa: sobre amarillo siempre texto `--tinta`.

```css
:root {
  --sol: #ffb400;
  --tinta: #111111;
  --papel: #fafaf8;
  --blanco: #ffffff;
  --gris: #6b6b66;
  --linea: #e5e5e0;
  --ok: #2e7d32;
  --alerta: #b3261e;
  --radio: 12px;
  --fuente: "Inter", system-ui, sans-serif;
}
```

## 4. Tipografía

- **Inter** para todo (400 y 500). Sin serif.
- Títulos: 500, espaciado -0.5 px. Texto: 400, interlineado 1.6.
- Cifras de precio con `font-variant-numeric: tabular-nums`.

## 5. Componentes (reglas)

- Tarjetas: fondo `--blanco`, borde 1 px `--linea`, radio 12 px, sin sombras.
- Botón primario: fondo `--tinta`, texto `--papel`. Botón de acento (uno por pantalla): fondo `--sol`, texto `--tinta`.
- Estados de pedido: pastilla con punto de color (`--sol` pendiente, `--ok` confirmado, `--alerta` agotado o vencido).
- Íconos de línea (Tabler o Lucide), trazo 1.5 px.

## 6. Tono de voz

Directo y en español boliviano neutro. Verbos primero, frases cortas.

| Sí | No |
|---|---|
| "Reservar almuerzo" | "Proceda a realizar su reserva" |
| "Quedan 3 porciones" | "¡¡Últimas unidades!!" |
| "Tu pedido está confirmado" | "Operación exitosa" |

## 7. Animación del logo para la web

### Alcance y encaje con SDD

La animación es **decorativa** y no forma parte del flujo transaccional del MVP. Se usa en la pantalla de inicio y de carga. Es **opcional**: si falta tiempo, se muestra el logo fijo. Nunca debe retrasar el flujo CA-01 → CA-04.

### Qué se anima

- **Entrada (2 a 3 s):** el sol aparece desde abajo, como al amanecer, sube a su posición, los rayos se dibujan uno a uno y la palabra "mediodía" aparece a su lado.
- **Reposo (bucle suave):** el sol respira con un brillo muy leve y los rayos giran despacio.
- **Fondo:** liso `#FAFAF8` para que el logo se funda con la página.

### Técnica

1. Se prepara un clip corto (3 a 5 s) con la animación sobre fondo liso.
2. Se exporta como video WebM/MP4 sin audio y con fondo del mismo color que la página; peso menor a 1 MB.
3. En la web se usa una etiqueta `<video autoplay muted playsinline>` con la imagen fija `logo-claro.png` como respaldo.
4. Con `prefers-reduced-motion` se muestra solo la imagen fija.
5. Alternativa sin video: animar `isotipo.svg` con CSS (rotación de rayos y entrada con `transform` y `opacity`). Pesa casi nada y funciona en cualquier dispositivo.

## 8. Tareas propuestas (incorporadas como bloque 8 de `docs/04-tareas.md`, con otra numeración)

| ID | Tarea | Depende de |
|---|---|---|
| T80 | Tokens de marca en CSS global, tipografía Inter y favicon | T01 |
| T81 | Preparar el clip de animación del logo (o versión CSS del SVG) | — |
| T82 | Pantalla de inicio con logo animado y respaldo de imagen fija | T80, T81 |
| T83 | Revisar accesibilidad (contraste, `prefers-reduced-motion`) y peso | T82 |

## 9. Registro de decisiones

| Fecha | Decisión |
|---|---|
| 06-dic-2026 | Nombre se mantiene: mediodía. |
| 06-dic-2026 | Paleta A (tinta y sol) elegida sobre B (naranja y azul noche) y C (verde y lima). |
| 06-dic-2026 | Logo final: sol de línea minimalista con contorno, más "mediodía" en minúsculas. |
| 06-dic-2026 | Se descarta el video scroll de un plato; se anima el logo. Es opcional y no bloquea el MVP. |
