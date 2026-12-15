# 05 · Validación (VALIDATE)

> Resultado: **Pasa**, **Falla** o **No implementado**. Desde el 15-dic-2026 la app guarda en Postgres (Supabase) y tiene reglas probadas en servidor; los criterios que aún dicen «No implementado» esperan las tareas de código de Julia y Vale. Los criterios están en `02-especificacion.md`, sección 12.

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
| CA-10 saltar y reprogramar | Vale | Recorrido visual de `/app/pase` | No implementado | Vista preparada; falta regla transaccional. |
| CA-11 producción del día | Leo | Prueba de 6 pedidos y 12 créditos, y revisión de «Porciones de hoy» en `/negocio`, 15-dic-2026 | Pasa | `tests/unit/restaurante.test.ts` da 18 porciones por plato; el resumen muestra cada plato con sueltas y de pases. |
| CA-12 cupo de pases | Leo | Prueba automática, 14-dic-2026 | Pasa | Rechaza el pase completo e indica el día sin cupo. |
| CA-13 doble toque | Leo | Prueba automática, 14-dic-2026 | Pasa | Un solo pedido con la misma clave. |
| CA-14 pago fallido | Leo | Prueba automática, 14-dic-2026 | Pasa | Pase suspendido y sin cupo. |
| CA-15 precio mensual fijo | Julia | Contratar a Bs 510 y subir el plato de Bs 30 a 35 en la prueba de dominio. | No implementado | Se mantienen Bs 510 y el nuevo precio calculado es Bs 595. Falta la renovación en pantalla. |
| CA-16 comisión | Julia | Calcular la comisión semanal sobre Bs 27 y revisar cómo se registra la entrega. | No implementado | La función devuelve Bs 2,16. Falta guardar esa comisión al entregar. |
| CA-17 aislamiento | Leo | Prueba automática, 14-dic-2026 | Pasa | Nadie ve ni modifica lo ajeno. |
| CA-18 instalación limpia | Julia | Instalar desde una copia limpia con npm install y npm run dev en el puerto 3115. Cerrar la pestaña, reabrir el seguimiento y recargar. | Pasa | Aparecieron 8 restaurantes y se conservó B-00 entregado en el mismo navegador. Se reinició la vista, no el servidor. |
| CA-19 flujo en 360 px | Vale | Chromium 360×800 en `/app` y `/app/restaurante/[id]`, 14-dic-2026 | Pasa | `scrollWidth = 360`, `clientWidth = 360` en catálogo y detalle; navegación completa visible. |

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
