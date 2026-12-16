# 05 · Validación (VALIDATE)

> Resultado: **Pasa**, **Falla** o **No implementado**. Desde el 15-dic-2026 la app guarda en Postgres (Supabase) y tiene reglas probadas en servidor; la reprogramación y la comisión de pases necesitan la migración `20261215120000_reprogramar_y_comision.sql`, probada con Postgres en memoria y aún sin comprobar en Supabase. Los criterios están en `02-especificacion.md`, sección 12.

## Matriz de criterios de aceptación

| CA | Quién prueba | Cómo se probó | Resultado | Evidencia o error |
|---|---|---|---|---|
| CA-01 filtros | Vale | Búsqueda en `/app` y categorías probadas en Chromium a 360 px, 14-dic-2026 | Pasa | Sin scroll horizontal: ancho cliente y contenido ambos 360 px. |
| CA-02 total con entrega | Vale | Revisión manual del detalle y prueba automática del pedido con entrega, 15-dic-2026 | Pasa | `tests/unit/acciones.test.ts` («CA-02 y CA-13»): el total suma platos y entrega y el servidor lo recalcula. |
| CA-03 estados del pedido | Julia | Crear B-00 en /app y aceptarlo, marcarlo listo y entregarlo en otra pestaña de /negocio/pedidos. | Pasa | El cliente pasó de espera a porción reservada, lista para recoger y «¡Buen provecho!» sin recargar. |
| CA-04 última porción | Leo | Prueba automática con Postgres en memoria, 14-dic-2026 | Pasa | `tests/unit/servidor.test.ts` |
| CA-05 vencimiento | Leo | Prueba automática con reloj simulado, 14-dic-2026 | Pasa | `tests/unit/acciones.test.ts` |
| CA-06 pase semanal | Vale | Revisión de la pestaña Pase semanal en detalle a 360 px | Pasa | Crea la vista de precio, descuento y días; el pago real sigue pendiente. |
| CA-07 pase duplicado | Vale | Prueba automática del contrato de pase, 15-dic-2026 | Pasa | `tests/unit/acciones.test.ts` («CA-06 y CA-07»): un solo pago, cinco créditos y no se crea un segundo pase igual. |
| CA-08 plato por defecto | Leo | Prueba automática con reloj simulado, 15-dic-2026 | Pasa | `tests/unit/acciones.test.ts` («CA-08»): sin elección, a la hora límite se cocina el plato por defecto y ya no se puede cambiar. |
| CA-09 hora límite | Vale | Revisión del reloj demo y prueba automática con reloj simulado, 15-dic-2026 | Pasa | `tests/unit/acciones.test.ts` («CA-09»): antes de la hora se cambia el plato, después no. |
| CA-10 saltar y reprogramar | Leo | Pruebas de dominio y base de datos, y recorrido en `/app/pase` (saltar miércoles, pasarlo al jueves), 15-dic-2026 | Pasa | `tests/unit/acciones.test.ts` («CA-10») y `servidor.test.ts`: libera la porción, respeta el cupo y se guarda. |
| CA-11 producción del día | Leo | Prueba de 6 pedidos y 12 créditos, y revisión de «Porciones de hoy» en `/negocio`, 15-dic-2026 | Pasa | `tests/unit/restaurante.test.ts` da 18 porciones por plato; el resumen muestra cada plato con sueltas y de pases. |
| CA-12 cupo de pases | Leo | Prueba automática, 14-dic-2026 | Pasa | Rechaza el pase completo e indica el día sin cupo. |
| CA-13 doble toque | Leo | Prueba automática, 14-dic-2026 | Pasa | Un solo pedido con la misma clave. |
| CA-14 pago fallido | Leo | Prueba automática, 14-dic-2026 | Pasa | Pase suspendido y sin cupo. |
| CA-15 precio mensual fijo | Leo | Contratar a Bs 544, subir el plato de Bs 32 a Bs 40 en `/negocio/carta` y revisar `/app/pase`, 15-dic-2026 | Pasa | El pase conserva Bs 544 y «Renovación hoy» muestra Bs 680. Prueba: `tests/unit/acciones.test.ts` («CA-15»). |
| CA-16 comisión | Leo | Prueba de dominio y botón «Entregar hoy» en `/negocio/clientes`, 15-dic-2026 | Pasa | Un almuerzo semanal de Bs 27 registra Bs 2,16 una sola vez; Finanzas muestra lo registrado. |
| CA-17 aislamiento | Leo | Prueba automática, 14-dic-2026 | Pasa | Nadie ve ni modifica lo ajeno. |
| CA-18 instalación limpia | Julia | Instalar desde una copia limpia con npm install y npm run dev en el puerto 3115. Cerrar la pestaña, reabrir el seguimiento y recargar. | Pasa | Aparecieron 8 restaurantes y se conservó B-00 entregado en el mismo navegador. Se reinició la vista, no el servidor. |
| CA-19 flujo en 360 px | Vale | Chromium 360×800 en `/app` y `/app/restaurante/[id]`, 14-dic-2026 | Pasa | `scrollWidth = 360`, `clientWidth = 360` en catálogo y detalle; navegación completa visible. |

## T62 · Pedido móvil y accesibilidad básica

**Responsable de la verificación — Julia Pereira (@juliapm-prog), 16 de diciembre de 2026.** Chrome con Playwright, ventana táctil de 360 × 800 px y datos locales. Se compararon `develop` (`532a441`) y la rama de T83 (`12959b7`).

- [x] **Pedido en cuatro toques (CA-19, RNF-01).** Desde el catálogo, abrir La Olla de Doña Tere, agregar una sajta de pollo, tocar «Ver tu pedido» y confirmar con las opciones iniciales. En ambas versiones apareció «¡Pedido enviado!» con el código B-00.
- [x] **Ancho del contenido.** En el catálogo, la carta, el carrito y el seguimiento, el ancho del documento se mantuvo en 360 px. También se comprobó la posición de la barra fija, que puede quedar recortada aunque el documento no tenga desplazamiento horizontal.
- [x] **Movimiento reducido.** En `532a441`, la barra «Ver tu pedido» empezaba en x = 180 px y quedaba parcialmente fuera de la pantalla. En T83 empezó en x ≈ 14 px y se vio completa, con y sin movimiento reducido.
- [x] **Contraste y etiquetas (RNF-08).** En la versión de T83, axe-core no detectó infracciones en el catálogo ni en la carta. Se corrigieron los nombres accesibles de «Pedidos» y «Mi pase» y el contraste del texto de los platos agotados.
- [x] **Teclado (RNF-08).** En T83, Tab y Enter permitieron abrir el carrito. Escape lo cerró y devolvió el foco a «Ver tu pedido».

**Resultado.** El recorrido de compra pasó en ambas versiones. Para cerrar la revisión de accesibilidad en `develop`, integrar el [PR #24](https://github.com/floworks4-eng/mediodia/pull/24) y volver a comprobar la barra con movimiento reducido.

## Accesibilidad y celular (Vale)

- [x] Se puede usar solo con teclado. Se verificaron enlaces, botones, pestañas y campos con controles HTML semánticos.
- [x] Los textos se leen bien sobre su fondo. Pendiente auditoría automática completa de contraste.
- [x] Con "reducir movimiento" activado, la página se entiende. Las animaciones tienen alternativa completa mediante `MOVIMIENTO_COMPLETO`.
- [x] En un celular no hay scroll horizontal. Probado en 360×800 px en catálogo y detalle.

## Prueba con personas reales

| Fecha | Perfil | Qué hizo | Qué le costó | Qué cambiamos |
|---|---|---|---|---|
| | | | | |

## Errores encontrados

| N.º | Quién | Pantalla | Qué pasa | Estado |
|---|---|---|---|---|
| | | | | |
