# 02 · Especificación del producto (SPECIFY)

> **Estado:** v0.3, **aprobada por los tres integrantes** (§14). Pendientes P1–P7 cerrados con valores por defecto; cambios de alcance en el recuadro de abajo.
> **Regla SDD:** no se programa hasta aprobar este documento y cerrar los puntos de la §11.
> Antecedentes: `00-descubrimiento.md` (problema, Canvas de propuesta de valor) y `01-enfoque-canvas-competencia.md` (modelo de negocio y competidores).
> Decisiones ya cerradas: D1 pedidos dentro de la app · D2 tres modelos de compra · D3 el restaurante es quien paga · D6 Next.js + TypeScript + SQLite · D7 La Paz, Bolivia · D8 pase semanal como modelo central.

> **Cambios de alcance v0.3 (08-dic-2026, decisión del equipo tras ver la primera demo):**
> 1. **El cliente elige restaurante, no "menú del día".** La app del oficinista muestra restaurantes (con categoría, tiempo, distancia, calificación) y la **carta** de cada uno. Un pedido puede tener **varios platos** (carrito). Los pases semanal y mensual se mantienen igual.
> 2. **Sistema de gestión para el restaurante.** Además de la bandeja, el restaurante tiene un sistema para el día a día: resumen con métricas (ventas, pedidos, ticket promedio, neto tras comisión, ventas por hora, comparación con la semana anterior a la misma hora, lo más pedido, porciones vendidas), tablero de pedidos por estado, carta y stock editables, clientes y pases, y finanzas con cierre del día descargable en CSV. Es el **valor agregado** que justifica la comisión (RN12).
> 3. **Datos de demostración ficticios:** 8 restaurantes y sus clientes son inventados.
> 4. **Aceptar un pedido de varios platos es "todo o nada"** (amplía RN1): o se descuentan las porciones de todos, o el pedido se rechaza por agotado.
> Los RF afectados (RF-01..04, RF-20..25) se leen con estos cambios; la trazabilidad completa se actualizará con el backend.

---

## 1. Descripción y objetivo

**Producto: _Mediodía_**. Plataforma web para el piloto del **Centro de La Paz**, adaptable a celular.

Aplicación web adaptable a celular donde **pequeños restaurantes de La Paz publican su menú del día** y **oficinistas de una zona de oficinas aseguran su almuerzo** de tres maneras: pedido del día, **pase semanal** (5 almuerzos, lunes–viernes) y **suscripción mensual** (4 semanas).

**Objetivo del MVP.** Demostrar, en un único flujo completo, que:
1. el oficinista encuentra, compra y sigue su almuerzo sin fricción y con mejor precio si es constante; y
2. el restaurante conoce con anticipación cuántas porciones debe cocinar y gestiona sus pedidos en un solo panel sin sobreventa.

## 2. Problema identificado

- **Oficinista:** no sabe qué hay hoy ni cuánto cuesta, decide cada día dónde comer, llega y se agotó, gasto mensual impredecible.
- **Restaurante:** pedidos dispersos (chats, libreta), repite menú y precio a cada consulta, no sabe cuánto cocinar (desperdicio o plato agotado), el delivery generalista le cobra comisión alta.
- **Contexto La Paz (ver `01`):** inflación alta, precios de insumos volátiles, delivery generalista en expansión (PedidosYa, Yango, Uber Eats), sin oferta visible de pase semanal/mensual de almuerzo de barrio.

## 3. Usuarios

| Rol | Descripción | Necesidad principal |
|---|---|---|
| **Oficinista (cliente)** | Persona que trabaja en la zona piloto, almuerza fuera 3–5 días/semana. | Almuerzo resuelto, confirmado y económico. |
| **Restaurante (operador)** | Dueño o encargado de un comedor/restaurante con menú diario. | Demanda conocida, un solo panel, cero sobreventa. |
| **Administrador de demo** *(solo equipo)* | Carga datos de demostración y reinicia el estado. | Preparar y repetir el escenario del Demo Day. |

## 4. Propuesta de valor

> *Para el oficinista:* "Tu almuerzo de toda la semana, resuelto, a mejor precio y sin fila."
> *Para el restaurante:* "Sabe cuánto cocinar mañana: ingresos recurrentes y menos desperdicio."

## 5. Alcance

**Funciona hoy en la demo**
- El cliente consulta la carta y simula pedidos y pases. Los datos quedan en el navegador.
- El restaurante gestiona carta, existencias y pedidos. Consulta clientes, finanzas y el total de porciones para hoy.

**Pendiente para el MVP**
- Conectar las pantallas con el servidor y las tablas de Supabase. Aplicar permisos por usuario y evitar sobreventas entre dispositivos.
- Registrar comisiones al entregar y mostrar la producción desglosada por plato.

**Fuera del MVP**
- Pagos y cobros reales, reparto propio, mapas y cuentas empresariales.
- Aplicación nativa, avisos push, varias ciudades, reseñas y fidelización.

## 6. Glosario y estados

- **Almuerzo:** unidad vendible = plato del menú del día elegido (puede incluir sopa/postre según el restaurante).
- **Crédito:** derecho a 1 almuerzo contenido en un pase o suscripción (uno por día laborable).
- **Cupo de pases:** número máximo de porciones diarias que el restaurante reserva para titulares de pase/suscripción.
- **Hora límite de pedido (HLP):** hasta cuándo se puede pedir o elegir plato para hoy (por defecto 10:30).
- **Hora límite de salto (HLS):** hasta cuándo se puede saltar/reprogramar un día (por defecto 09:00).
- **Plato por defecto:** plato que se asigna si el titular no elige antes de la HLP.

**Estados del pedido:** `pendiente → confirmado → listo → entregado`; terminales alternos: `rechazado`, `vencido`, `cancelado`, `saltado`.
**Estados del pase/suscripción:** `activo`, `suspendido` (pago fallido), `finalizado`, `cancelado`.
**Estados del pago (simulado):** `pendiente`, `pagado`, `fallido`.

## 7. Requisitos funcionales

Prioridad: **M** = obligatorio MVP · **D** = deseable.

### 7.1 Oficinista
| ID | Requisito | Prio |
|---|---|---|
| RF-01 | Ver el catálogo de restaurantes con nombre, zona, categoría, valoración, tiempo, distancia y sus cartas de platos con precio y disponibilidad. | M |
| RF-02 | Buscar restaurantes por nombre, zona, etiqueta o plato y filtrar la lista por categoría. El presupuesto máximo y las modalidades de recogida/entrega quedan preparados para el backend. | M |
| RF-03 | Ver el **total a pagar** antes de confirmar (plato × cantidad + costo de entrega si aplica). | M |
| RF-04 | Hacer un **pedido del día**: plato, cantidad, modalidad y hora de recogida/entrega. | M |
| RF-05 | Contratar un **pase semanal** con un restaurante para una semana lun–vie. | M |
| RF-06 | Contratar una **suscripción mensual** (4 semanas) con opción de pago único o en 4 cuotas semanales. | M |
| RF-07 | Ver un **calendario** de los días con almuerzo asegurado, el plato elegido o el plato por defecto. | M |
| RF-08 | **Elegir/cambiar plato** de un día cubierto hasta la HLP. | M |
| RF-09 | **Saltar** un día cubierto hasta la HLS y reprogramarlo a otro día de la misma semana si hay cupo. | M |
| RF-10 | Consultar el **estado de cada pedido** y recibir un aviso en la app cuando se confirme, rechace, venza o esté listo. | M |
| RF-11 | Ver el historial de pedidos, pases y pagos con su gasto acumulado. | D |
| RF-12 | Cancelar un pedido propio mientras esté `pendiente`. | M |

### 7.2 Restaurante
| ID | Requisito | Prio |
|---|---|---|
| RF-20 | Consultar en `/negocio` el resumen de ventas, pedidos y porciones. La edición del perfil queda pendiente. | M |
| RF-21 | En `/negocio/carta`, agregar platos y ajustar precios y porciones sin reducir el total por debajo de lo vendido. En «Pases y precios», configurar el cupo diario de pases, la hora límite y el plato por defecto. | M |
| RF-22 | Consultar si un plato está agotado y reponer porciones desde la carta. La copia del menú anterior queda pendiente. | M |
| RF-23 | Recibir y ver en una **bandeja** los pedidos del día con su estado; **aceptar o rechazar** pedidos sueltos. | M |
| RF-24 | Avanzar un pedido confirmado a `listo` y luego a `entregado`. | M |
| RF-25 | Consultar en el resumen «Cocinar hoy», suma de porciones de pedidos aceptados y créditos activos del día, con desglose por plato (CA-11). | M |
| RF-26 | Definir el precio del pase semanal y mensual de su restaurante (afecta solo contrataciones futuras). | M |
| RF-27 | Ver los pases/suscripciones activos y los ingresos comprometidos de la semana. | D |

### 7.3 Sistema
| ID | Requisito | Prio |
|---|---|---|
| RF-30 | Control de porciones **sin sobreventa**: aceptar un pedido o reservar un crédito descuenta porciones en una sola operación atómica. | M |
| RF-31 | **Vencimiento automático**: un pedido suelto `pendiente` sin respuesta en el plazo pasa a `vencido` y el cliente recibe aviso. | M |
| RF-32 | **Plato por defecto** automático a la HLP para créditos sin elección. | M |
| RF-33 | **Idempotencia**: enviar dos veces la misma solicitud no crea dos pedidos ni dos cobros. | M |
| RF-34 | **Pagos simulados** (QR/transferencia/efectivo al recoger) con estado y registro; pago semanal fallido suspende la semana siguiente. | M |
| RF-35 | Calcular y registrar la **comisión de plataforma** por almuerzo completado (para mostrar el modelo de ingresos). | M |
| RF-36 | **Datos de demostración** precargados y comando/botón para reiniciarlos. | M |
| RF-37 | Sesión simple por rol (oficinista / restaurante / admin demo) con usuarios de demostración. | M |

## 8. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-01 | **Usabilidad móvil:** todas las pantallas del oficinista funcionan en 360 px de ancho; pedir el almuerzo del día en ≤ 4 toques desde el catálogo. |
| RNF-02 | **Rendimiento:** las acciones principales responden en < 2 s con los datos de demostración. |
| RNF-03 | **Instalación sencilla:** clonar, instalar y ejecutar con ≤ 3 comandos documentados en el `README`, sin cuentas externas. |
| RNF-04 | **Persistencia:** los datos se conservan al reiniciar la aplicación (base de datos local). |
| RNF-05 | **Consistencia/concurrencia:** dos solicitudes simultáneas por la última porción resultan en una sola aceptada. |
| RNF-06 | **Seguridad básica:** cada oficinista solo ve sus pedidos; cada restaurante solo ve los suyos; las rutas del restaurante exigen el rol correspondiente; entradas validadas en servidor. |
| RNF-07 | **Localización:** interfaz en español, montos en **bolivianos (Bs)** con formato `Bs 27,50`, horarios en hora de La Paz (UTC−4). |
| RNF-08 | **Accesibilidad básica:** contraste legible, controles con etiqueta, uso con teclado en formularios. |
| RNF-09 | **Mantenibilidad:** lógica de negocio separada de la interfaz y del acceso a datos (capa de repositorio) para poder migrar a otra base. |
| RNF-10 | **Calidad:** las reglas RN1–RN12 tienen pruebas automáticas; el proyecto compila y pasa las pruebas en limpio. |

## 9. Reglas de negocio

| ID | Regla |
|---|---|
| RN0 | El precio de un pase/suscripción queda **fijado al contratarlo**. El restaurante puede cambiar precios solo para contrataciones futuras; la suscripción mensual se revisa al renovar. |
| RN1 | Un pedido solo se acepta si hay porciones; aceptar descuenta de forma atómica (sin sobreventa). |
| RN2 | Cada restaurante define HLP (por defecto 10:30) y HLS (por defecto 09:00). Pasadas, no se puede pedir, elegir ni saltar. |
| RN3 | Crédito sin elección a la HLP → se asigna el **plato por defecto** del restaurante. |
| RN4 | **Saltar un día:** libera la porción; el crédito puede **reprogramarse a otro día laborable de la misma semana** con cupo; si no se reprograma, **caduca al terminar la semana** *(ver P2)*. |
| RN5 | Pedido suelto sin respuesta en **10 minutos** → `vencido` (aviso al cliente). Un rechazo también avisa. Si el pedido consumía un crédito, el crédito **no se pierde**. |
| RN6 | Solo días laborables (lun–vie). Feriados configurables por el admin de demo no cuentan ni se cobran. |
| RN7 | Un cliente no puede tener **dos pases activos del mismo restaurante** para la misma semana. |
| RN8 | La misma solicitud enviada dos veces (misma clave de idempotencia) produce **un solo** pedido/cobro. |
| RN9 | **Pase semanal:** pago por adelantado de una semana; si el pago falla → `suspendido` y no se reserva cupo. **Mensual en cuotas:** si falla una cuota semanal, la semana siguiente queda suspendida. |
| RN10 | El restaurante define un **cupo diario de pases**; no se pueden contratar créditos para un día que ya alcanzó el cupo. Las porciones no reservadas por pases quedan para pedidos sueltos. |
| RN11 | **Los pases se confirman automáticamente** si hay cupo (no pasan por la bandeja de aceptación, para no saturar la hora pico). Solo los pedidos sueltos requieren aceptar/rechazar. |
| RN12 | **Comisión de plataforma (supuesto a validar):** 10 % pedido suelto · 8 % pase semanal · 6 % suscripción mensual, calculada sobre almuerzos **entregados**. |
| RN13 | **Contratación de pase:** hasta el domingo 23:59 para la semana siguiente, o el mismo lunes hasta la HLS para la semana en curso. No hay prorrateo: si se contrata a mitad de semana, aplica a la semana siguiente. |
| RN14 | **Descuentos (supuestos de demo):** pase = precio unitario −10 %; mensual = −15 %. Los define el restaurante dentro de un rango (0–25 %). |

## 10. Restricciones del proyecto

- Equipo de 3 integrantes, **todos** con commits, PR y revisiones en un repositorio GitHub (GitFlow).
- Tecnología: Next.js + TypeScript + SQLite (D6), sin servicios externos obligatorios.
- Pagos solo simulados; sin datos personales reales de terceros en el repositorio.
- Demo de **6 minutos** en vivo sobre un escenario completo (ver §12 y `00 §6`).
- Los precios, descuentos y comisiones son **supuestos de demostración** sin validación de campo.

## 11. Contradicciones, vacíos y decisiones pendientes

**Resueltos al redactar**
| # | Hallazgo | Resolución |
|---|---|---|
| R1 | "Pago al recoger" choca con pases prepagados. | Pedido suelto: pago al recoger o simulado; pases: pago simulado por adelantado (RN9). |
| R2 | El pase confirma créditos por adelantado, pero la bandeja exige aceptar cada pedido. | Los pases se confirman solos con cupo (RN10, RN11). |
| R3 | Un precio mensual fijo es riesgoso con inflación. | Precio fijado al contratar + revisión al renovar (RN0) y pase semanal como modelo central (D8). |
| R4 | "Crédito acreditado" por saltar un día era ambiguo. | Reprogramable en la misma semana o caduca (RN4). |

**Pendientes → CERRADOS con el valor por defecto (decisión del equipo)**
| ID | Pregunta | Decisión (valor por defecto adoptado) |
|---|---|---|
| P1 | Nombre definitivo y zona piloto concreta (D5). | Nombre: *Mediodía*; zona piloto: **Centro de La Paz**. |
| P2 | ¿Un día saltado y no reprogramado **caduca** o se traslada a la semana siguiente? | Caduca (protege al restaurante). |
| P3 | ¿El restaurante puede **rechazar** una contratación de pase aunque haya cupo? | No en MVP. |
| P4 | ¿Qué modalidades hay: solo **recoger** o también entrega del restaurante? | Ambas, entrega con costo fijo definido por el restaurante. |
| P5 | ¿La suscripción mensual incluye plato único o varios? | Igual que el pase, con elección diaria. |
| P6 | ¿Cuántos restaurantes y usuarios de demostración? | 4 restaurantes, 6 oficinistas, 1 admin. |
| P7 | ¿Se registra a usuarios nuevos o solo usuarios de demo? | Solo usuarios de demo con registro simple opcional. |

**Decisión del equipo:** el nombre es **mediodía** y el piloto se ubica en el **Centro de La Paz**.

## 12. Criterios de aceptación

Formato *Dado / Cuando / Entonces*. Cada criterio será una prueba (automática o manual) en `04-validacion.md`.

| ID | Cubre | Criterio |
|---|---|---|
| CA-01 | RF-01, RF-02 | **Dado** el catálogo de restaurantes publicado, **cuando** el oficinista escribe un plato o zona y elige una categoría, **entonces** solo ve las tarjetas que coinciden y puede abrir su carta sin perder el contexto de búsqueda. |
| CA-02 | RF-03, RF-04 | **Dado** un plato de Bs 30 y entrega de Bs 5, **cuando** elige cantidad 2 con entrega, **entonces** el total mostrado es Bs 65 y el pedido queda `pendiente`. |
| CA-03 | RF-23, RF-24 | **Dado** un pedido `pendiente`, **cuando** el restaurante lo acepta y luego lo marca listo y entregado, **entonces** el oficinista ve cada cambio de estado en su pantalla. |
| CA-04 | RF-30, RNF-05 | **Dado** 1 porción restante, **cuando** dos oficinistas piden a la vez, **entonces** solo uno queda `confirmado` y el otro recibe "agotado" y el pedido no se acepta. |
| CA-05 | RF-31, RN5 | **Dado** un pedido `pendiente`, **cuando** pasan 10 min sin respuesta, **entonces** pasa a `vencido` y el oficinista ve un aviso. |
| CA-06 | RF-05, RN13, RN14 | **Dado** un plato de Bs 30 y descuento 10 %, **cuando** el oficinista contrata el pase semanal, **entonces** se registra un pago de Bs 135 y se crean 5 créditos (lun–vie) en el calendario. |
| CA-07 | RN7 | **Dado** un pase activo con un restaurante, **cuando** intenta contratar otro pase del mismo restaurante para la misma semana, **entonces** el sistema lo impide con un mensaje claro. |
| CA-08 | RF-32, RN3 | **Dado** un crédito sin plato elegido, **cuando** llega la HLP, **entonces** se asigna el plato por defecto del restaurante. |
| CA-09 | RF-08, RN2 | **Dado** un día cubierto, **cuando** el oficinista cambia su plato antes de la HLP, **entonces** el cambio se guarda; **después** de la HLP el sistema lo rechaza. |
| CA-10 | RF-09, RN4 | **Dado** un crédito del miércoles, **cuando** lo salta antes de la HLS, **entonces** el miércoles queda `saltado`, la porción se libera, y puede reprogramarlo al jueves si hay cupo. |
| CA-11 | RF-25 | **Dado** 6 pedidos sueltos confirmados y 12 créditos del día, **cuando** el restaurante abre la vista de producción, **entonces** ve 18 porciones totales desglosadas por plato. |
| CA-12 | RN10 | **Dado** un cupo de pases de 12 para un día lleno, **cuando** otro oficinista contrata un pase, **entonces** ese día no se puede cubrir y se informa el motivo. |
| CA-13 | RF-33, RN8 | **Dado** una solicitud enviada dos veces (doble toque), **entonces** existe un solo pedido y un solo cobro. |
| CA-14 | RF-34, RN9 | **Dado** un pago semanal marcado como `fallido`, **entonces** el pase de la semana siguiente queda `suspendido` y no reserva cupo. |
| CA-15 | RF-06, RN0 | **Dado** una suscripción mensual contratada a Bs 510, **cuando** el restaurante sube sus precios, **entonces** la suscripción vigente conserva Bs 510 y la renovación muestra el nuevo precio. |
| CA-16 | RF-35, RN12 | **Dado** un almuerzo de pase semanal entregado de Bs 27, **entonces** se registra una comisión de Bs 2,16 (8 %). |
| CA-17 | RNF-06 | **Dado** dos oficinistas distintos, **entonces** ninguno puede ver ni modificar los pedidos del otro; un restaurante no ve los de otro. |
| CA-18 | RNF-03, RNF-04 | **Dado** un equipo limpio con Node instalado, **cuando** se siguen los pasos del `README`, **entonces** la app inicia con datos de demostración y los datos persisten tras reiniciar. |
| CA-19 | RNF-01 | **Dado** una pantalla de 360 px, **entonces** el flujo "ver menú → pedir" se completa sin scroll horizontal y en ≤ 4 toques. |

**Escenario de demo (6 min) que debe funcionar de punta a punta:** CA-01 → CA-02 → CA-06 → CA-10 → CA-03 → CA-11 → CA-04.

## 13. Trazabilidad (resumen)

| Valor del Canvas | Requisitos que lo sostienen |
|---|---|
| Comparar menús y precio total | RF-01, RF-02, RF-03 |
| Almuerzo recurrente más barato | RF-05, RF-06, RN13, RN14 |
| Demanda predecible para el restaurante | RF-25, RF-27, RN10 |
| Sin sobreventa ni confusión de estados | RF-30, RF-24, RF-10, RN1 |
| Modelo de ingresos visible | RF-35, RN12 |

## 14. Aprobación

| Integrante | Revisó | Fecha | Comentarios |
|---|---|---|---|
| Julia | ☑ | 2026-12-14 | |
| Leo (`floworks4-eng`) | ☑ | 16-dic-2026 | |
| Vale (`valevaldeza1707-del`) | ☑ | 14-dic-2026 | Revisa los requisitos del lado cliente y el alcance actual de `/app`. |

> Al aprobar: se cierran los pendientes P1–P7 (o se dejan con el valor por defecto) y se pasa a `03-plan-tecnico.md`.

**Actualización de cliente v0.3 (Vale, 14-dic-2026).** La interfaz implementada no presenta un menú único compartido: muestra 8 restaurantes ficticios, permite buscar por texto o categoría, abrir la carta de cada restaurante y agregar varios platos al carrito. La vista conserva el pedido suelto, el pase semanal y el mensual como modalidades. Los filtros de presupuesto y modalidad programados deben considerarse pendientes hasta que existan datos reales y API; en la demo actual no aparecen controles separados de presupuesto ni HLP por restaurante.

**Nota sobre el momento de la aprobación.** La especificación se escribió el 6 de diciembre de 2026, antes del primer código (7 de diciembre), pero las firmas de esta tabla son del 14 y 16 de diciembre, cuando ya existía una demo. El detalle está en el README, «Orden real del proceso».
