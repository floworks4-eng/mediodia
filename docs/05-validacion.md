# 05 · Validación (VALIDATE)

> Resultado: **Pasa**, **Falla** o **No implementado**. La demo actual es solo frontend, así que varios criterios aún no se pueden cumplir. Los criterios están en `02-especificacion.md`, sección 12.

## Matriz de criterios de aceptación

| CA | Quién prueba | Cómo se probó | Resultado | Evidencia o error |
|---|---|---|---|---|
| CA-01 filtros | Vale | | | |
| CA-02 total con entrega | Vale | | | |
| CA-03 estados del pedido | Julia | Crear B-00 en /app y aceptarlo, marcarlo listo y entregarlo en otra pestaña de /negocio/pedidos. | Pasa | El cliente pasó de espera a porción reservada, lista para recoger y «¡Buen provecho!» sin recargar. |
| CA-04 última porción | Leo | | | |
| CA-05 vencimiento | Leo | | | |
| CA-06 pase semanal | Vale | | | |
| CA-07 pase duplicado | Vale | | | |
| CA-08 plato por defecto | Vale | | | |
| CA-09 hora límite | Vale | | | |
| CA-10 saltar y reprogramar | Vale | | | |
| CA-11 producción del día | Julia | Simular 6 pedidos y 12 créditos en dos platos (tests/unit/restaurante.test.ts). Comparar con el resumen. | No implementado | El cálculo devuelve 18 y distingue los platos. El resumen muestra solo el total de Cocinar hoy. |
| CA-12 cupo de pases | Leo | | | |
| CA-13 doble toque | Leo | | | |
| CA-14 pago fallido | Leo | | | |
| CA-15 precio mensual fijo | Julia | Contratar a Bs 510 y subir el plato de Bs 30 a 35 en la prueba de dominio. | No implementado | Se mantienen Bs 510 y el nuevo precio calculado es Bs 595. Falta la renovación en pantalla. |
| CA-16 comisión | Julia | Calcular la comisión semanal sobre Bs 27 y revisar cómo se registra la entrega. | No implementado | La función devuelve Bs 2,16. Falta guardar esa comisión al entregar. |
| CA-17 aislamiento | Leo | | | |
| CA-18 instalación limpia | Julia | Instalar desde una copia limpia con npm install y npm run dev en el puerto 3115. Cerrar la pestaña, reabrir el seguimiento y recargar. | Pasa | Aparecieron 8 restaurantes y se conservó B-00 entregado en el mismo navegador. Se reinició la vista, no el servidor. |
| CA-19 flujo en 360 px | Vale | | | |

## Accesibilidad y celular (Vale)

- [ ] Se puede usar solo con teclado.
- [ ] Los textos se leen bien sobre su fondo.
- [ ] Con "reducir movimiento" activado, la página se entiende.
- [ ] En un celular no hay scroll horizontal.

## Prueba con personas reales

| Fecha | Perfil | Qué hizo | Qué le costó | Qué cambiamos |
|---|---|---|---|---|
| | | | | |

## Errores encontrados

| N.º | Quién | Pantalla | Qué pasa | Estado |
|---|---|---|---|---|
| | | | | |
