# 00 · Descubrimiento y propuesta de valor

> Estado: **vigente** (Fases 1–3 del reto: problema, alcance y tecnologías). Describe el alcance de la versión entregada.
> Metodología: Value Proposition Canvas. Siguiente paso tras la aprobación: `01-especificacion.md` (SPECIFY).

---

## 1. Lectura crítica del texto base

El texto de la compañera es un buen punto de partida, pero no puede pasar tal cual a SPECIFY.

**Qué aporta (se conserva)**
- Los dos lados del mercado: oficinistas (demanda) y pequeños restaurantes con menú diario (oferta).
- Una web adaptable a celular, con piloto en **una sola zona de oficinas**.
- Riesgos técnicos reales: porciones que se agotan, doble envío del mismo pedido, restaurante que no responde a tiempo.
- Monetización planteada como hipótesis, no como hecho.

**Qué está vago o se contradice (hay que resolverlo)**

| # | Problema del texto | Cómo lo resolvemos |
|---|---|---|
| 1 | Presenta **dos enfoques** alternativos (WhatsApp vs. pedidos internos). Un MVP no puede ser dos productos. | Elegimos el **enfoque 2** (pedidos dentro de la app), porque es el único que sostiene suscripción y semanas prepagadas. WhatsApp pasa a "opcional: aviso al restaurante". |
| 2 | "Pago al recoger" en el piloto **no es compatible** con suscripción ni con pago semanal: ahí el cliente paga *antes*. | Los pagos se **simulan** en el demo (sin pasarela real) y se modelan como entidad `Pago`. El pedido suelto sí puede quedar "pago al recoger". |
| 3 | Dos monetizaciones (suscripción al restaurante *y* comisión) sin decidir. | Hipótesis única: **comisión por almuerzo completado**; cambia el porcentaje según el modelo de compra (ver §4). Queda como hipótesis a validar. |
| 4 | "B2B" no está definido. Restaurante → oficinista es B2C. | Aclaramos: la plataforma es **B2B2C**. El cliente que paga a la plataforma es el *restaurante* (B2B); quien consume es el oficinista (B2C). Cuentas de *empresa* que pagan almuerzos a sus empleados quedan **fuera del MVP** y como evolución. |
| 5 | No hay evidencia: todo son "hipótesis para las entrevistas". | El equipo debe hacer **mínimo 3 entrevistas** (oficinistas y dueños) antes de aprobar la spec. Dejamos guion en §8. |
| 6 | Sin cifras (precios, descuentos, plazos). | Proponemos valores **de demo**, marcados como supuestos (§4). |
| 7 | Nada sobre el modelo que ahora piden: pedido del día, mensual y semanal. | Se diseña en §4. |

---

## 2. Planteamiento (la idea que queremos llevar a cabo)

**Producto (nombre definitivo): _Mediodía_** — plataforma web para el piloto del **Centro de La Paz**, donde pequeños restaurantes publican su menú del día y los oficinistas aseguran su almuerzo con tres formas de compra:

1. **Pedido del día** — pido hoy lo que se me antoje.
2. **Pase semanal** — pago por semana y tengo mi almuerzo los 5 días (lunes–viernes).
3. **Suscripción mensual** — me suscribo por el mes y obtengo el mejor precio por almuerzo.

**Problema.** El oficinista pierde tiempo y dinero decidiendo cada día dónde almorzar, y el pequeño restaurante no sabe cuántas porciones cocinar: cocina "a ojo", desperdicia comida o se queda sin plato.

**Propuesta de valor en una frase.**
> *"Tu almuerzo del día, resuelto y más barato; y para el restaurante, demanda conocida antes de prender la cocina."*

**Insight clave.** Las suscripciones no son solo un descuento para el cliente: convierten al restaurante en un negocio **con demanda predecible** (sabe el lunes a las 8:00 cuántos almuerzos vender). Ese es el diferenciador frente a una app de delivery genérica.

---

## 3. Value Proposition Canvas

### 3.1 Segmento A — Oficinista (usuario final)

| Perfil del cliente | |
|---|---|
| **Trabajos por hacer** | Almorzar en ~1 hora, dentro de presupuesto; no decidir todos los días; volver a la oficina a tiempo; comer algo decente entre semana. |
| **Dolores** | No sabe qué hay hoy ni cuánto cuesta; consulta restaurante por restaurante; llega y ya se agotó; espera sin saber si el pedido fue aceptado; gasto mensual impredecible; la app de delivery es cara (comisión + envío). |
| **Beneficios deseados** | Saber precio total antes de pedir; confirmación clara; ahorro por constancia; cero decisiones recurrentes; poder saltar un día sin perder el pago. |

| Mapa de valor | |
|---|---|
| **Productos y servicios** | Catálogo de menús del día por zona y presupuesto; carrito y pedido con hora de recogida/entrega; pase semanal; suscripción mensual; seguimiento de estado; calendario de almuerzos asegurados. |
| **Aliviadores de dolor** | Filtro por zona y presupuesto; total visible antes de enviar; estados *pendiente → confirmado → listo → entregado*; aviso si es rechazado o vence; porciones reservadas (no se agotan para quien tiene pase). |
| **Creadores de beneficio** | Descuento escalonado (diario < semanal < mensual); "saltar día" sin cargo antes de la hora límite; plato por defecto si no eliges; historial de gasto. |

### 3.2 Segmento B — Pequeño restaurante con menú diario (cliente que paga)

| Perfil del cliente | |
|---|---|
| **Trabajos por hacer** | Vender todas las porciones del día; cocinar la cantidad justa; atender el pico de mediodía sin errores; encontrar clientes nuevos de la zona. |
| **Dolores** | Pedidos dispersos en chats/libreta; repite el menú y precio a cada consulta; no sabe cuánto cocinar (desperdicio o plato agotado); cambios de hora generan confusión; cada app de delivery se lleva comisión alta. |
| **Beneficios deseados** | Demanda conocida de antemano; ingresos recurrentes; un solo panel; más clientes sin invertir en marketing. |

| Mapa de valor | |
|---|---|
| **Productos y servicios** | Panel para publicar menú del día (platos, precio, porciones, hora límite); bandeja de pedidos con aceptar/rechazar; **vista de producción del día** (cuántas porciones cocinar, incluidas las de suscriptores); cierre de pedido. |
| **Aliviadores de dolor** | Un solo lugar para todos los pedidos; control automático de porciones (nadie vende la última porción dos veces); reutilizar el menú de ayer. |
| **Creadores de beneficio** | Pronóstico de demanda (suscripciones activas); ingreso semanal/mensual comprometido; solo paga comisión cuando vende. |

### 3.3 Ajuste problema–solución (*fit*)

| Dolor principal | Respuesta del producto | Cómo lo demostramos |
|---|---|---|
| Oficinista: no sabe qué hay ni cuánto cuesta | Catálogo con filtros y total previo | Demo: filtrar por presupuesto y ver total |
| Oficinista: decide todos los días | Pase semanal / suscripción mensual | Demo: contratar pase y ver calendario |
| Restaurante: no sabe cuánto cocinar | Vista de producción con porciones comprometidas | Demo: panel del restaurante tras 2 pedidos + 1 pase |
| Ambos: confusión sobre el estado | Estados del pedido en ambos lados | Demo: aceptar → listo → entregado en vivo |

---

## 4. Los tres modelos de compra (propuesta a validar)

> **Interpretación a confirmar:** entendimos tres modelos —pedido en el día, pago semanal por 5 días y suscripción mensual—. Si en realidad querían "mensual con pago semanal" como un solo modelo, ver decisión D2 en §7.

Precios **de demostración en bolivianos** (supuestos, a validar en entrevistas en La Paz): almuerzo = **Bs 30**.

| | 1. Pedido del día | 2. Pase semanal | 3. Suscripción mensual |
|---|---|---|---|
| **Qué compra** | 1 almuerzo, hoy | 5 almuerzos (lun–vie) de una semana | 20 almuerzos del mes (≈ 4 semanas) |
| **Precio** | Bs 30 | Bs 135 (**Bs 27** c/u, −10 %) | Bs 510 (**Bs 25,50** c/u, −15 %) · con revisión de precio por inflación |
| **Cuándo se paga** | Al pedir (o al recoger) | Una vez por semana, por adelantado | Mensual **o** en 4 cuotas semanales *(ver D2)* |
| **Compromiso** | Ninguno | 1 semana | Renovación mensual, cancelable |
| **Elección del plato** | Cada vez | Cada día (o plato por defecto) | Cada día (o plato por defecto) |
| **Valor para el restaurante** | Venta incierta | Demanda conocida 1 semana | Demanda conocida 1 mes |
| **Comisión a la plataforma (hipótesis)** | 10 % | 8 % | 6 % |

> **Decisión D8 (aprobada):** el **pase semanal es el modelo central** (protege al restaurante de la inflación y es de bajo compromiso para el cliente). El **pedido del día** es la puerta de entrada. La **suscripción mensual** equivale a 4 semanas consecutivas con el precio de la primera semana garantizado y **revisión de precio al renovar**; puede pagarse en 4 cuotas semanales.

**Reglas de negocio iniciales (a validar)**
- **RN0.** El precio de un pase o suscripción **queda fijado al momento de contratarlo**; el restaurante puede cambiar el precio solo para contrataciones futuras, y el mensual se revisa cada renovación.
- **RN1.** Un pedido solo se acepta si hay porciones disponibles; aceptarlo **descuenta porciones de forma atómica** (sin sobreventa).
- **RN2.** Cada restaurante define una **hora límite** de pedido y de cancelación (p. ej. 10:30 / 09:00).
- **RN3.** Pase o suscripción: si el cliente no elige plato antes de la hora límite, se le asigna el **plato por defecto** del restaurante.
- **RN4.** Puede **saltar un día** antes de la hora límite; el almuerzo saltado **se acredita** (no se pierde) hasta fin de periodo.
- **RN5.** Si el restaurante **rechaza o no responde** en el plazo (demo: 10 min), el pedido pasa a *vencido* y el oficinista es avisado; si ya tenía pase, **no se consume** el crédito.
- **RN6.** Solo se pueden contratar pases para días laborables; los feriados configurables no cuentan.
- **RN7.** Un cliente no puede tener **dos pases activos** del mismo restaurante en el mismo periodo.
- **RN8.** Enviar dos veces la misma solicitud no crea dos pedidos (idempotencia).
- **RN9.** Los pagos son **simulados** en el demo; el estado del pago queda registrado (`pagado`, `pendiente`, `fallido`). Un pago semanal fallido **suspende** el pase de la semana siguiente.

---

## 5. Alcance del MVP

**Dentro (debe estar en el demo)**
- Rol **oficinista**: ver menús, filtrar por zona/presupuesto/modalidad, ver total, pedir, contratar pase semanal o mensual, ver calendario y estado, saltar un día.
- Rol **restaurante**: perfil, publicar menú con porciones/precio/hora límite, bandeja de pedidos (aceptar/rechazar/listo/entregado), vista de producción del día.
- Estados del pedido y avisos en la app.
- Datos de demostración precargados (3–4 restaurantes, 1 zona).
- Pruebas automáticas de las reglas críticas (RN1, RN3, RN4, RN5, RN8).

**Opcional (si alcanza el tiempo)**
- Aviso por WhatsApp (`wa.me`) al restaurante.
- Repetir pedido anterior; agrupar compañeros.
- Reporte simple de ventas y platos más pedidos.

**Fuera del MVP (explícito)**
- Pagos reales / pasarela; cobro automático de comisiones.
- Cuentas de **empresa** que pagan a sus empleados.
- Delivery propio, mapas, notificaciones push, app nativa.
- Multi-ciudad; programas de fidelidad.

**Restricciones**
- Debe instalarse y ejecutarse con pocos comandos en cualquier laptop (jurado/docente).
- Tres integrantes con contribuciones verificables en Git.
- Tiempo de demo en vivo: 6 minutos → un solo escenario completo (§6).

---

## 6. Escenario del Demo Day (6 min) — guía de lo que debe funcionar

1. **Restaurante "Doña Rosa"** publica el menú de hoy: 2 platos, 30 porciones, hora límite 10:30.
2. **Ana (oficinista)** filtra por presupuesto, ve el total y hace un **pedido del día**.
3. **Ana** contrata un **pase semanal** y ve su calendario lun–vie; **salta el miércoles**.
4. En el panel de Doña Rosa aparece el pedido: lo **acepta** y se descuentan porciones.
5. La **vista de producción** muestra "cocinar 18 porciones: 6 sueltas + 12 de pases".
6. Se marca *listo* → *entregado*; Ana ve cada cambio.
7. Caso borde: otro oficinista intenta pedir la **última porción** a la vez → solo uno la obtiene.

---

## 7. Decisiones pendientes para el equipo (bloquean SPECIFY)

| ID | Decisión | Recomendación inicial |
|---|---|---|
| **D1** | ¿Estamos de acuerdo en elegir el **enfoque 2** (pedido dentro de la app) y dejar WhatsApp como opcional? | Sí. |
| **D2** | ¿Son **3 modelos** (día / semanal / mensual) o **2** (día / mensual con pago semanal)? | 3 modelos; en el mensual permitir elegir "pagar en 4 cuotas semanales". |
| **D3** | ¿"B2B" significa solo que **el restaurante es quien paga**, o también cuentas de empresa? | Solo restaurante en el MVP; empresa = evolución. |
| **D4** | Moneda, precios y descuentos reales de la zona. | Usar valores de §4 y validarlos en entrevistas. |
| **D5** | ¿Zona piloto concreta (oficinas/universidad cercana) y nombre del producto? | **Centro de La Paz**; nombre definitivo: **Mediodía**. |
| **D6** | Tecnología (ver §9): ¿SQLite local o Supabase? | SQLite local para el demo. |

---

## 8. Validación en campo (hacer antes de aprobar la spec)

Mínimo **3 entrevistas** (2 oficinistas, 1 dueño de restaurante). Guion corto:
- *Oficinista:* ¿cuánto gastas al mes en almuerzo? ¿cómo eliges dónde comer? ¿qué pasa cuando llegas y no hay? ¿pagarías por adelantado una semana si te sale más barato? ¿cuánto de descuento lo haría atractivo?
- *Restaurante:* ¿cómo recibes pedidos hoy? ¿cuánta comida sobra o falta? ¿te sirve saber cuántos almuerzos vendes con una semana de anticipación? ¿qué comisión aceptarías?
- Registrar respuestas en `docs/05-validacion.md` (nombre opcional, fecha, hallazgos).

---

## 9. Propuesta tecnológica (para justificar en Fase 3)

| Opción | Pros | Contras | Veredicto |
|---|---|---|---|
| **Next.js + TypeScript + SQLite (local)** | Una sola app web móvil/desktop; instalación con `npm install && npm run dev`; sin cuentas externas; transacciones SQL reales para control de porciones. | Hay que migrar a Postgres para producción. | **Recomendada para el demo.** |
| Next.js + TypeScript + Supabase | Auth y Realtime listos; camino directo a producción. | Requiere cuenta/keys; el jurado necesita internet y configuración; más fricción para "instalar y ejecutar". | Camino de evolución; aislar el acceso a datos tras una capa de repositorio. |
| App móvil (Expo) | Notificaciones nativas. | Instalación/distribución; no aporta al demo. | Descartada. |
| Escritorio / terminal | — | Mala experiencia para ambos usuarios. | Descartada. |

Justificación: para una demo que se ejecuta en cualquier laptop, **menos infraestructura = menos riesgo**. Se mantiene la posibilidad de pasar a Supabase sin reescribir la lógica de negocio.

---

## 10. Cómo se cubrirá cada requisito del reto

| Requisito | Dónde / cómo |
|---|---|
| Problema, público, propuesta de valor | Este documento (§2–3) |
| SDD (specify → plan → tasks → implement → validate) | `docs/01-especificacion.md`, `02-plan-tecnico.md`, `03-tareas.md`, `04-validacion.md` |
| Git/GitHub/GitFlow, 3 integrantes | `main`, `develop`, `feature/*`, `release/*`, tag `v1.0.0`; tareas repartidas por integrante con PR y revisión cruzada |
| Producto funcional | App web en `/app` con datos de demostración |
| Pruebas y validación | Pruebas automáticas + matriz de criterios de aceptación con evidencias |
| README, instalación | `README.md` en la raíz |
| Demo Day | Guion de 15 min en `docs/05-demo-day.md` |

> **Aviso de integridad del proceso.** La evaluación mira el historial real de Git y la participación individual. Por eso el repositorio se prepara con estructura, documentos y tareas por integrante, pero **cada persona debe hacer sus propios commits y PR con su cuenta** y poder explicar su parte del código.
