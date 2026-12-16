# 05 · Validación (VALIDATE)

> Resultado: **Pasa**, **Falla** o **No implementado**. Desde el 15-dic-2026 la app guarda en Postgres (Supabase) y tiene reglas probadas en servidor; la reprogramación y la comisión de pases necesitan la migración `20261215120000_reprogramar_y_comision.sql`, probada con Postgres en memoria y aún sin comprobar en Supabase. Los criterios están en `02-especificacion.md`, sección 12.

## T12 · Reutilizar la carta de ayer

Prueba local del 16 de diciembre de 2026 en Chrome, con datos del navegador.

1. Abrir `/negocio/carta` en Casa Illimani el lunes. Sin una carta anterior, el botón está deshabilitado.
2. En Demo, avanzar al martes. Las 11 porciones vendidas del lunes quedaron en el historial. El martes empezó con 0 vendidas y 40 disponibles. Cambiar el precio de Bs 32 a Bs 88 y sumar tres porciones.
3. Pulsar «Reutilizar menú de ayer» y cancelar. El precio se mantuvo en Bs 88.
4. Repetir y confirmar. Volvieron el precio de Bs 32 y las 40 porciones planificadas.
5. Aceptar un pedido de dos silpanchos, volver a cambiar el plan a 43 y aplicar dos veces la carta de ayer. En ambas ocasiones quedaron 2 vendidas y 38 disponibles. Pulsar + dejó 39 disponibles sin cambiar las ventas.

Se recuperan los precios y los totales de porciones de los platos coincidentes. Se mantienen los platos nuevos, las ventas del día, los cierres manuales de hoy y los ajustes de pases. Al cambiar de día se recalcula el inventario y se descarta el estado de agotado del día anterior. El reloj simula una semana de lunes a viernes. Saltar días o retroceder descarta la copia.

Las pruebas de dominio comprueban permisos, aislamiento entre restaurantes y repetición de la acción. La migración `20261216010000_menu_anterior.sql` se probó con PostgreSQL en memoria al cambiar el día de `config_demo`. Falta verificarla en Supabase. El control del reloj conectado a la base depende de T60.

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

## T83 · Accesibilidad y rendimiento (Julia Pereira)

Revisión local de la compilación de producción en Chrome con Playwright y axe-core 4.14.1. Se usó un contexto nuevo por ruta, datos de demostración del navegador y movimiento reducido. Cada pantalla se examinó 900 ms después de la carga.

- [x] **Contraste y nombres accesibles.** Se corrigieron los enlaces móviles sin nombre, las etiquetas del reloj y el logotipo, y el contraste de estados, notas, platos agotados y pedidos entregados. El segundo análisis de las diez vistas no detectó infracciones automáticas. Queda fuera de esta medición la experiencia con lector de pantalla.
- [x] **Teclado.** En 360 × 800, usar Tab y Enter para abrir La Olla de Doña Tere, agregar una sajta y abrir «Ver tu pedido». El foco pasó al botón Cerrar del diálogo. Escape cerró el carrito y devolvió el foco a «Ver tu pedido».
- [x] **Movimiento reducido.** Emular `prefers-reduced-motion: reduce` antes de navegar. Se omitieron animaciones del panel y del carrito. Los anillos se dibujan directamente con su valor final. Chrome no registró animaciones CSS activas al tomar las muestras.
- [x] **Ancho.** El contenido no superó el ancho de la ventana en la muestra. En Carta y stock, el ancho pasó de 1417 a 1366 px al permitir que los campos del formulario se ajusten a su columna.
- [x] **Tiempo de respuesta.** Del Enter al siguiente control visible, abrir el restaurante tardó 285 ms, agregar el plato 284 ms y abrir el carrito 83 ms. Los tres casos quedaron por debajo de 2 s (RNF-02) en esta ejecución local.
- [x] **Peso inicial.** Suma de `encodedBodySize` de navegación y recursos en Performance antes de cargar axe, redondeada a KiB. Incluye recursos precargados y puede variar entre ejecuciones.

| Ventana | Rutas en orden | KiB por ruta |
|---|---|---|
| 360 × 800 | `/`, `/app`, `/app/restaurante/olla-tere`, `/app/pedidos`, `/app/pase` | 318, 291, 327, 283, 319 |
| 1366 × 800 | `/negocio`, `/negocio/pedidos`, `/negocio/carta`, `/negocio/clientes`, `/negocio/finanzas` | 353, 350, 352, 349, 349 |

**Comprobaciones del proyecto.** Pasaron `npm run lint` y `npm run build`. Con `npm test` pasaron 53 de 54 pruebas. El caso de servidor sin restaurantes tardó 6,4 s y excedió el límite de 5 s. Con `npm test -- --testTimeout=20000` pasaron las 54. Se mantuvo el límite original del repositorio.

## Lado cliente y demo (16-dic-2026)

| Tarea | Cómo se probó | Resultado |
|---|---|---|
| T17 avisos y T53 gasto | `tests/unit/avisos.test.ts` | Pasa. Los avisos se ven en «Tus pedidos» y se marcan como leídos. |
| T22 doble toque | El botón «Confirmar pedido» se bloquea mientras envía; el servidor ya ignoraba repetidos (CA-13). | Pasa |
| T60 reloj y reinicio con base | `tests/unit/validacion.test.ts` y `datos.test.ts` | Pasa en pruebas y en la web en línea (reinicio). |
| T61 recorrido de la demo | `npm run test:e2e` a 360 px, con datos del navegador | Pasa |

## Portada como presentación (16-dic-2026)

Recorrida en Brave a 1366×768 y 1920×1080, con animaciones y con movimiento reducido. Se corrigieron frases encimadas con movimiento reducido y los rayos del sol sobre los botones.

## Web en línea con base de datos (16-dic-2026)

En https://mediodia-steel.vercel.app (Vercel + Supabase), con dos navegadores separados:

| Paso | Resultado |
|---|---|
| El cliente confirma un pedido | Aparece en el panel del restaurante del otro navegador |
| El restaurante acepta | El cliente lo ve «En la cocina» |
| Reiniciar la demo | Los datos vuelven al estado inicial |

## Prueba con personas reales

| Fecha | Perfil | Qué hizo | Qué le costó | Qué cambiamos |
|---|---|---|---|---|
| | | | | |

## T13 · Publicación de la carta

**Julia Pereira · 16 de diciembre de 2026 · Pasa en la demo local** (`532a441`, RF-20 a RF-22).

Se usaron dos pestañas del mismo navegador con los datos de demostración de La Olla de Doña Tere. La prueba verifica el panel y la vista del cliente. La persistencia en Supabase queda fuera de esta comprobación.

| Acción en `/negocio/carta` | Resultado observado |
|---|---|
| Agregar «Prueba Julia» a Bs 30. | Apareció sin recargar en la carta del cliente en `/app/restaurante/olla-tere` con el mismo precio. |
| Marcar el plato como agotado y volver a ponerlo a la venta. | El cliente vio «Agotado por hoy» y, al reponerlo, pudo volver a agregarlo. |
| Guardar un cupo de 21 pases por día, la hora límite de las 10:15 y «Prueba Julia» como plato por defecto. | Los tres valores se conservaron al recargar el panel. |

La copia del menú anterior se evalúa por separado en T12.

## Errores encontrados

| N.º | Quién | Pantalla | Qué pasa | Estado |
|---|---|---|---|---|
| 1 | Julia | Resumen del restaurante | La producción sumaba pedidos de otros días. | Corregido (T40) |
| 2 | Julia | Finanzas | El cierre del día mezclaba ventas y comisiones de otros días. | Corregido (T42) |
