# 06 · Branding y landing con video scroll

> **Estado:** v0.1 · Paleta A (tinta y sol) elegida por el equipo. Nombre: **mediodía** (nombre de trabajo).

## 1. Idea de marca

- **Promesa:** tu almuerzo, asegurado.
- **Personalidad:** simple, confiable, cálida sin ser infantil. Producto, no folleto.
- **Símbolo:** un punto amarillo, el sol del mediodía, que acompaña al nombre en minúsculas.
- **Principio de diseño:** casi todo es blanco y negro; el amarillo aparece solo donde hay que mirar (logo, estado activo, un llamado a la acción).

## 2. Logo

| Archivo | Uso |
|---|---|
| `public/brand/logo.svg` | Encabezado, documentos, portada del pitch |
| `public/brand/isotipo.svg` | Favicon, icono de app, avatar |

Reglas: respetar el espacio libre equivalente al diámetro del punto; no cambiar el color del punto; sobre fondo oscuro, el texto pasa a `--papel`.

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

## 7. Landing con video scroll

### Alcance y encaje con SDD

La landing es **pública y estática**; no forma parte del flujo transaccional del MVP. Se agrega como bloque 8 de tareas (ver `docs/04-tareas.md`) y es **opcional**: si falta tiempo, se sustituye por imágenes fijas. Nunca debe retrasar el flujo CA-01 → CA-04.

### Técnica

1. Se prepara un clip corto de video (5–8 s) por escena.
2. Se extraen los fotogramas con ffmpeg (≈120 imágenes WebP, 1280 px de ancho).
3. Un `<canvas>` dibuja el fotograma que corresponde a la posición del scroll (GSAP ScrollTrigger o JS propio con `requestAnimationFrame`).
4. Se precargan los primeros fotogramas y el resto en segundo plano. Con `prefers-reduced-motion` se muestra solo el primer fotograma.

```bash
ffmpeg -i clip.mp4 -vf "fps=24,scale=1280:-2" -c:v libwebp -quality 70 public/landing/frames/f_%03d.webp
```

Peso objetivo: menos de 6 MB en total. Sin audio.

### Historia del scroll (3 escenas)

| Escena | Texto en pantalla | Qué se ve |
|---|---|---|
| 1. 11:50 | "Son las 11:50. ¿Qué almuerzas?" | Escritorio de oficina, reloj, el sol entra por la ventana |
| 2. 12:30 | "Tu menú ya está reservado." | El plato llega y se apoya sobre la mesa |
| 3. Mediodía | "Un pase semanal. Cinco almuerzos. Cero filas." | Plano cenital de la mesa, el sol del mediodía se vuelve el punto del logo |

### Cómo revisar el resultado antes de usarlo

- ¿La cámara se mueve en una sola dirección sin saltos? Si no, regenerar.
- ¿El plato o los objetos cambian de forma entre cuadros? Si sí, descartar el clip.
- ¿Pesa menos de 6 MB convertido a fotogramas? Si no, bajar a 960 px o 90 fotogramas.
- ¿La comida se parece a comida boliviana real? Si no, reemplazar por fotos reales del restaurante piloto.

## 8. Tareas propuestas (a incorporar en `docs/04-tareas.md`)

| ID | Tarea | Depende de |
|---|---|---|
| T80 | Tokens de marca en CSS global, tipografía Inter y favicon | T01 |
| T81 | Preparar clips de video y extraer fotogramas | — |
| T82 | Landing con canvas y scroll (GSAP) con respaldo de imagen fija | T80, T81 |
| T83 | Revisar accesibilidad (contraste, `prefers-reduced-motion`) y peso | T82 |

## 9. Registro de decisiones

| Fecha | Decisión |
|---|---|
| 06-dic-2026 | Nombre se mantiene: mediodía. |
| 06-dic-2026 | Paleta A (tinta y sol) elegida sobre B (naranja y azul noche) y C (verde y lima). |
| 06-dic-2026 | Landing con video scroll es opcional y no bloquea el MVP. |
