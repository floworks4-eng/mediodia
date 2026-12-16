# 07 · Pitch: guion, datos y modelo de ingresos

> **Estado:** v0.1 (13-dic-2026). La página principal (`/`) funciona como apoyo visual del Elevator Pitch del Demo Day.
> Las cifras de la página salen de `src/data/pitch.ts` (datos con fuente) y `src/domain/proyeccion.ts` (proyección con supuestos, con pruebas en `tests/unit/dominio.test.ts`).

## 1. Recorrido de la página (orden del pitch)

| # | Sección | Mensaje | Animación |
|---|---|---|---|
| 0 | Hero | "Es mediodía en La Paz." Miles de personas se preguntan dónde almorzar. | El reloj pasa de 11:58 a 12:00 dígito por dígito; el sol asoma por el horizonte y sube con el scroll. |
| 1 | ¿Por qué mediodía? | El nombre: el sol en lo más alto = la hora del almuerzo. Nació de una contradicción: gente sin almuerzo y comedores que botan comida. | Sección fija: el sol recorre el cielo de 06:00 a 12:00 sobre los cerros, el reloj avanza, el cielo se calienta y aparece la palabra. |
| 2 | La realidad | Cinco datos con fuente (informalidad, inflación, precio del almuerzo, desperdicio, QR). | Las tarjetas se revelan con máscara, los números cuentan y cada una tiene su mini gráfico. |
| 3 | Por qué existe el sistema | Dos lados del mostrador: problemas del oficinista y del restaurante, conectados al sol. | Las líneas se dibujan hacia el sol del centro y aparecen las soluciones. |
| 4 | Cómo funciona | Cuatro pasos de las 9:00 a las 12:30. | Pasos en horizontal con un sol que recorre la línea. |
| 5 | Tres formas de almorzar | Bs 30 suelto, Bs 135 semanal, Bs 510 mensual. | Tarjetas en 3D con conteo. |
| 6 | Por qué estos precios | Las cuatro razones: Bs 30 es lo que ya se paga, el pase semanal (−10 %) y el mensual (−15 %), y una comisión de 6 a 10 % porque no hay repartidores. La comparación de comisiones se muestra en la calculadora de la sección 7. | Las cuatro tarjetas entran en 3D, escalonadas. |
| 7 | Para restaurantes | Qué gana el restaurante y un sistema de gestión gratis (incluido al usar la app): módulos que se abren en la demo, precio de sistemas aparte y calculadora de comisiones con sus propios números. | La tarjeta oscura crece, el panel se llena, los módulos y las comparaciones entran escalonados y las cifras cuentan al mover el control. |
| 8 | Modelo de negocio | Ingresos desde 2027, equilibrio en 2028, cuándo empieza cada fuente de ingreso. | Barras de ingresos y costos por año; el sol de "punto de equilibrio" cae sobre 2028. |
| — | Cierre | "Mañana a las 12:30, tu almuerzo ya está listo." | Máscara circular amarilla que sube como un amanecer. |

## 2. Guion sugerido de 2 minutos

> Sigue el orden de la página: gancho, problema, solución, negocio y cierre. Es una base para ensayar; cada integrante puede decirlo con sus palabras.

1. **(0:00–0:10) Gancho.** "Son las 12:00 en La Paz, y miles de personas que trabajan fuera se preguntan lo mismo: ¿dónde almuerzo hoy?"
2. **(0:10–0:25) El nombre.** "Mediodía es cuando el sol llega a lo más alto: la hora del almuerzo. Nació de una contradicción: gente haciendo fila por un plato que se acabó y comedores que botan comida porque cocinaron de más."
3. **(0:25–0:40) La realidad.** "En el mercado Yungas, algunos almuerzos pasaron de Bs 25 a Bs 35. En Bolivia, el QR Simple registró 891 millones de operaciones en 2025."
4. **(0:40–0:55) Problema y solución.** "El oficinista no sabe si le alcanzará; el restaurante no sabe cuánto cocinar. mediodía los conecta antes de las 12."
5. **(0:55–1:15) Cómo funciona.** "Eliges restaurante, reservas antes de las 10:30 y recoges sin fila. Por día, con un pase semanal o con una suscripción mensual."
6. **(1:15–1:30) Precios.** "En la demo, un almuerzo cuesta Bs 30 y con pase semanal sale a Bs 27. Proponemos una comisión del 6 al 10 %. El restaurante se encarga de la entrega o el cliente recoge el pedido."
7. **(1:30–1:45) Restaurante.** "Además el restaurante recibe gratis el sistema para sus pedidos, stock, clientes y finanzas. Miren." *(abrir un módulo de la demo)*
8. **(1:45–2:00) Negocio y cierre.** "Si en 2027 participan 20 restaurantes y se cumplen nuestros supuestos, proyectamos alcanzar el equilibrio en 2028. Mañana a las 12:30, tu almuerzo ya está listo."

## 3. Datos y fuentes

| Dato | Cifra | Fuente |
|---|---|---|
| Empleo informal en Bolivia | 84,5 % en 2023. El 82,2 % atribuido a 2025 queda **sin verificar**. | [ILOSTAT, Bolivia, Encuesta Continua de Empleo](https://ilostat.ilo.org/data/country-profiles/?ref_area=BOL) |
| Inflación acumulada en Bolivia en 2025 | 20,40 % | [INE, diciembre de 2025](https://www.ine.gob.bo/index.php/el-indice-de-precios-al-consumidor-registro-una-variacion-positiva-en-diciembre-2025/) |
| Algunos almuerzos en el mercado Yungas de La Paz | De Bs 25 a Bs 35 (+40 %), junio 2026 | [Correo del Sur](https://correodelsur.com/economia/20260603/precios-de-alimentos-se-quintuplicaron-en-la-paz.html) |
| Desperdicio mundial en 2022 | De 1.050 millones de toneladas totales, el 28 % correspondió a servicios de comida. | [PNUMA, informe de 2024](https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report) |
| QR Simple en Bolivia | 891 millones de transacciones en 2025. Crecimiento del 131 % **sin verificar**. | [Los Tiempos](https://www.lostiempos.com/actualidad/economia/20260504/2025-se-duplico-uso-del-qr-paso-us-22547-millones-51293-millones) |
| Internet móvil | 11,13 millones de líneas (92,5 % de las líneas móviles), 2024. **Sin verificar** | [ATT](https://www.att.gob.bo/sites/default/files/archivos_listados_pdf/2025-10-28/Estado%20de%20situacion%20de%20las%20telecomunicaciones%20en%20Bolivia%202024.pdf) |
| Población La Paz + El Alto | 1,64 millones (755.732 + 885.035), conteo preliminar **sin verificar** | INE, Censo 2024, vía [eju.tv](https://eju.tv/?p=4315280). Las alcaldías cuestionan las cifras. |
| Mercado de comida a domicilio en Latinoamérica | USD 6,51 mil millones (2025), +9,8 % anual estimado. **Sin verificar** | [Informes de Expertos](https://informesdeexpertos.com/informes/mercado-latinoamericano-de-comida-a-domicilio-online) (consultora; otras fuentes dan cifras distintas) |
| Software para restaurantes | Nexora desde Bs 200 al mes por sucursal. RestauranteYa a Bs 329 **sin verificar**. | [Nexora](https://www.nexorabolivia.com/) y [PagosYa](https://www.pagosya.com.bo/). Los planes pueden incluir servicios distintos. |
| Comisiones de reparto | 20–30 % de la venta en el caso de cevicherías peruanas. La tarifa boliviana queda **sin verificar**. | [Perú Retail](https://www.peru-retail.com/el-70-de-cevicherias-contratan-repartidores-propios-por-altas-comisiones-en-apps-de-delivery/) |
| Pase semanal de almuerzo en La Paz | Oferta local **sin verificar** | Búsqueda del equipo, dic. 2026 (ver `01-enfoque-canvas-competencia.md`) |

> Revisión J3 · 14 de diciembre de 2026. Para la exposición, usar solo cifras comprobadas con su año y ámbito. Los precios y comisiones de Mediodía son supuestos de la demo.

## 4. Modelo de ingresos (supuestos)

**Fuentes de ingreso y año de inicio**

| Fuente | Desde | Cómo se cobra |
|---|---|---|
| Comisión por pedido suelto | 2027 | 10 % del pedido |
| Pases semanal y mensual | 2027 | 8 % y 6 %, cobrados por adelantado |
| Plan Negocio Pro | 2028 | Bs 99 al mes por restaurante, opcional (varios locales, reportes avanzados). El sistema de gestión básico va incluido gratis al usar la app. |
| Convenios con empresas | 2028 | Bs 1.500 al mes por empresa que paga el almuerzo de su personal |
| Nuevas ciudades | 2029 | El Alto y Santa Cruz con el mismo modelo |

**Supuestos por año** (en `src/domain/proyeccion.ts`)

| Año | Etapa | Restaurantes | Almuerzos/día por restaurante | Plan Pro | Empresas | Costos (Bs) |
|---|---|---|---|---|---|---|
| 2027 | Piloto en La Paz | 20 | 12 | 0 | 0 | 240.000 |
| 2028 | La Paz completa | 80 | 18 | 40 | 5 | 720.000 |
| 2029 | El Alto y Santa Cruz | 250 | 20 | 150 | 20 | 2.200.000 |
| 2030 | Eje troncal | 600 | 22 | 400 | 60 | 5.400.000 |

Constantes: almuerzo promedio Bs 30; 240 días hábiles; mezcla 50 % suelto, 35 % semanal, 15 % mensual (comisión promedio 8,7 %).

**Resultado de la proyección**

| Año | Almuerzos | Ingresos de mediodía | Resultado |
|---|---|---|---|
| 2027 | 57.600 | Bs 150.336 | −Bs 89.664 |
| 2028 | 345.600 | Bs 1.039.536 | +Bs 319.536 (punto de equilibrio) |
| 2029 | 1.200.000 | Bs 3.670.200 | +Bs 1.470.200 |
| 2030 | 3.168.000 | Bs 9.823.680 | +Bs 4.423.680 |

**Riesgos del modelo:** la adopción real (almuerzos por día) es el supuesto más débil; la inflación puede obligar a revisar los precios de los pases; se desconoce la comisión que aceptarían los restaurantes.

## 5. Imágenes

Todas las animaciones son SVG y código (GSAP): no hay fotos ni imágenes generadas, así que no hay derechos de imagen que cuidar. Si el equipo quiere sumar fotos reales para el pitch, lo ideal son fotos propias de un restaurante del piloto.


## 6. Parte de Julia (secciones 06, 07 y 08)

**Qué voy a decir:**

- **[06 · Precios](respaldo/06-precios.png).** En la demo, un almuerzo suelto cuesta Bs 30. Con el pase semanal, cinco almuerzos salen a Bs 135, o Bs 27 por día. Con el mensual, veinte cuestan Bs 510, o Bs 25,50 por día.
- **[07 · Restaurantes](respaldo/07-restaurantes.png).** Cuando Ana pide una sajta de pollo, el restaurante [recibe el pedido](respaldo/01-pedidos.png). Al aceptarlo, [reserva la porción](respaldo/02-reserva.png). Después lo marca como [listo para recoger](respaldo/03-listo.png) y confirma la [entrega](respaldo/04-entrega.png). En el [resumen](respaldo/05-resumen.png) puede ver cuánto cocinar y desde el mismo panel gestiona [carta y stock](respaldo/05a-carta.png), [clientes y pases](respaldo/05b-clientes.png) y [finanzas](respaldo/05c-finanzas.png).
- **[08 · Negocio](respaldo/08-ingresos.png).** La gestión básica está incluida. Mediodía gana una comisión por cada almuerzo entregado. El modelo proyecta un resultado positivo en 2028 si se cumplen los supuestos de ventas, ingresos adicionales y costos.

**Preguntas posibles y respuestas:**

1. **¿Por qué usamos Bs 30?** Es un precio de referencia para la demo. Los precios reales dependen del restaurante y del plato.
2. **¿Cuánto ahorra Ana con un pase?** Frente a comprar cada almuerzo a Bs 30, ahorra Bs 15 por cinco almuerzos o Bs 90 por veinte.
3. **¿Cómo sabe el restaurante cuánto cocinar?** El resumen suma los pedidos sueltos confirmados y las porciones de pases del día, con el detalle por plato.
4. **¿Cuánto cobra Mediodía?** El 10 % por almuerzo suelto, el 8 % con pase semanal y el 6 % con pase mensual. Por ejemplo, el 8 % de Bs 27 son Bs 2,16.
5. **¿Qué pasa si el restaurante rechaza el pedido?** El stock se descuenta al aceptar. Si se rechaza, las porciones siguen disponibles y no se genera comisión.

## 7. Parte de Vale (apertura y secciones 01 a 05)

> Borrador preparado con ayuda de IA el 16-dic-2026. **Vale tiene que leerlo, cambiarlo con sus palabras y ensayarlo.**

**Qué voy a decir:** el texto de «0:00–2:00 · Elevator Pitch» de [09-guion-15-min.md](09-guion-15-min.md).

**Guion de la demo en vivo:** el bloque «5:00–7:00 · VALE · Cliente» del mismo guion.

**Preguntas posibles y respuestas:**

1. **¿Qué problema resuelven?** El oficinista pierde tiempo y a veces no encuentra su plato; el restaurante cocina sin saber cuántos vendrán.
2. **¿En qué se diferencian del delivery?** El delivery resuelve el transporte; aquí la porción queda asegurada y el restaurante conoce la demanda antes.
3. **¿Lo probaron con usuarios?** Todavía no.
4. **¿Qué pasa si no voy un día?** Salto el día antes de la hora límite y puedo pasarlo a otro día de la semana con cupo.
