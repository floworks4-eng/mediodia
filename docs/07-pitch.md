# 07 · Pitch: guion, datos y modelo de ingresos

> **Estado:** v0.1 (13-dic-2026). La página principal (`/`) funciona como apoyo visual del Elevator Pitch del Demo Day.
> Las cifras de la página salen de `src/data/pitch.ts` (datos con fuente) y `src/domain/proyeccion.ts` (proyección con supuestos, con pruebas en `tests/unit/dominio.test.ts`).

## 1. Recorrido de la página (orden del pitch)

| # | Sección | Mensaje | Animación |
|---|---|---|---|
| 0 | Hero | "Es mediodía en La Paz." 1,64 millones de personas se preguntan dónde almorzar. | El reloj pasa de 11:58 a 12:00 dígito por dígito; el sol asoma por el horizonte y sube con el scroll. |
| 1 | ¿Por qué mediodía? | El nombre: el sol en lo más alto = la hora del almuerzo. Nació de una contradicción: gente sin almuerzo y comedores que botan comida. | Sección fija: el sol recorre el cielo de 06:00 a 12:00 sobre los cerros, el reloj avanza, el cielo se calienta y aparece la palabra. |
| 2 | La realidad | Seis datos con fuente (informalidad, inflación, precio del almuerzo, desperdicio, QR, internet). | Las tarjetas se revelan con máscara, los números cuentan y cada una tiene su mini gráfico. |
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
3. **(0:25–0:40) La realidad.** "El 82 % del empleo en Bolivia es informal, la inflación de 2025 fue de 20,4 % y el almuerzo popular subió de Bs 25 a Bs 35. A la vez, en 2025 hubo 891 millones de pagos con QR: el paceño ya resuelve su día con el celular."
4. **(0:40–0:55) Problema y solución.** "El oficinista no sabe si le alcanzará; el restaurante no sabe cuánto cocinar. mediodía los conecta antes de las 12."
5. **(0:55–1:15) Cómo funciona.** "Eliges restaurante, reservas antes de las 10:30 y recoges sin fila. Por día, con un pase semanal o con una suscripción mensual."
6. **(1:15–1:30) Precios.** "Un almuerzo cuesta Bs 30 y con pase semanal Bs 27. Cobramos 6 a 10 % y no 15 a 30 % como una app de delivery, porque no pagamos repartidores."
7. **(1:30–1:45) Restaurante.** "Además el restaurante recibe gratis el sistema para sus pedidos, stock, clientes y finanzas. Miren." *(abrir un módulo de la demo)*
8. **(1:45–2:00) Negocio y cierre.** "Con un piloto de 20 restaurantes en 2027 ya facturamos y, con nuestros supuestos, llegamos al equilibrio en 2028. Mañana a las 12:30, tu almuerzo ya está listo."

## 3. Datos y fuentes

| Dato | Cifra | Fuente |
|---|---|---|
| Informalidad laboral en Bolivia | 82,2 % (2025) | OIT, citado por [eju.tv](https://eju.tv/?p=5051089). Otras estimaciones: 80,8–90 %. Por revisar: Verificar en ILOSTAT. |
| Inflación acumulada 2025 | 20,4 % | [CERES Bolivia](https://ceresbolivia.org/wp-content/uploads/2026/05/INFLACION-CANASTA-FAMILIAR-Y-CONFLICTIVIDAD-SOCIAL-EN-BOLIVIA-2026-CERES-PABLO-CUBA.pdf) |
| Almuerzo popular en La Paz | De Bs 25 a Bs 35 (+40 %), junio 2026 | [Correo del Sur](https://correodelsur.com/economia/20260603/precios-de-alimentos-se-quintuplicaron-en-la-paz.html) |
| Desperdicio de alimentos de servicios de comida | 28 % del total mundial; 1.050 millones de toneladas en 2022 | [PNUMA, Índice de Desperdicio de Alimentos 2024](https://wedocs.unep.org/bitstream/handle/20.500.11822/45275/Food-Waste-Index-2024-key-messages_SP.pdf) |
| Pagos con QR | 891 millones de transacciones en 2025, +131 % frente a 2024 | BCB y Asoban, vía [Los Tiempos](https://www.lostiempos.com/actualidad/economia/20260504/2025-se-duplico-uso-del-qr-paso-us-22547-millones-51293-millones) y [eju.tv](https://eju.tv/?p=4977164) |
| Internet móvil | 11,13 millones de líneas (92,5 % de las líneas móviles), 2024 | [ATT](https://www.att.gob.bo/sites/default/files/archivos_listados_pdf/2025-10-28/Estado%20de%20situacion%20de%20las%20telecomunicaciones%20en%20Bolivia%202024.pdf) |
| Población La Paz + El Alto | 1,64 millones (755.732 + 885.035), conteo preliminar | INE, Censo 2024, vía [eju.tv](https://eju.tv/?p=4315280). Las alcaldías cuestionan las cifras. |
| Mercado de comida a domicilio en Latinoamérica | USD 6,51 mil millones (2025), +9,8 % anual estimado | [Informes de Expertos](https://informesdeexpertos.com/informes/mercado-latinoamericano-de-comida-a-domicilio-online) (consultora; otras fuentes dan cifras distintas) |
| Planes de software para restaurantes en Bolivia | Bs 200 al mes ([Nexora](https://www.nexorabolivia.com/), Básico) y Bs 329 ([PagosYa](https://www.pagosya.com.bo/), RestauranteYa), leídos el 13-dic-2026. Hay planes más baratos en otros proveedores; no es un mínimo del mercado. Incluyen funciones que no tenemos (SIAT, mesas). | Sitios de los proveedores |
| Comisiones de apps de delivery | 15–30 % por pedido (otros países; en Bolivia no es público) | [Perú Retail](https://www.peru-retail.com/el-70-de-cevicherias-contratan-repartidores-propios-por-altas-comisiones-en-apps-de-delivery/) |
| Pase semanal de almuerzo en La Paz | No encontrado | Búsqueda del equipo, dic. 2026 (ver `01-enfoque-canvas-competencia.md`) |

> Antes del Demo Day, conviene confirmar en las entrevistas cuánto pagan los restaurantes de comisión y cuánto cuesta el almuerzo en la zona del piloto.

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

**Riesgos del modelo:** la adopción real (almuerzos por día) es el supuesto más débil; la inflación puede obligar a revisar los precios de los pases; la comisión aceptable para los restaurantes se debe validar en las entrevistas.

## 5. Imágenes

Todas las animaciones son SVG y código (GSAP): no hay fotos ni imágenes generadas, así que no hay derechos de imagen que cuidar. Si el equipo quiere sumar fotos reales para el pitch, lo ideal son fotos propias de un restaurante del piloto.

> **Pendiente de validar en entrevistas:** con qué gestiona hoy un restaurante (no afirmamos que "casi ninguno" tenga sistema: no encontramos un dato que lo pruebe).

## 6. Parte de Julia (secciones 06, 07 y 08)

**Qué voy a decir:**

- (escribir)

**Preguntas posibles y respuestas:**

- (escribir)

## 7. Parte de Vale (apertura y secciones 01 a 05)

**Qué voy a decir:**

- (escribir)

**Guion de la demo en vivo:**

- (escribir)

**Preguntas posibles y respuestas:**

- (escribir)
