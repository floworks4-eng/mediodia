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
