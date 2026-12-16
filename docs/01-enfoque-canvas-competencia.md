# 01 · Enfoque, Business Model Canvas y análisis de competidores

> Documento de **planteamiento** (no hay código aún). Complementa `00-descubrimiento.md`.
> Todo lo marcado como "por verificar" es una **hipótesis o dato a verificar** en su ciudad antes de la spec.

---

## 1. Nuestro enfoque en una página

**Qué somos.** Una plataforma de **almuerzo recurrente y predecible** para zonas de oficinas. No competimos por "pedir comida" (eso ya existe); competimos por **resolver el almuerzo de lunes a viernes** y por **darle al restaurante demanda conocida**.

**Para quién (dos lados).**
- *Oficinista* que almuerza fuera 3–5 días por semana con presupuesto limitado.
- *Pequeño restaurante / comedor con menú del día* en la misma zona, que hoy vende por boca a boca, WhatsApp o mostrador.

**Cómo ganamos valor (lo que nos diferencia).**
1. **Compromiso a cambio de precio:** pedido del día → pase semanal → suscripción mensual con descuento escalonado.
2. **Demanda comprometida para el restaurante:** panel de "cuánto cocinar hoy" con porciones de pedidos sueltos y de suscriptores.
3. **Hiperlocal:** una sola zona, restaurantes pequeños, recogida a pie (sin depender de repartidores).
4. **Simplicidad:** un solo flujo, sin cuentas complicadas ni apps que instalar (web móvil).

**Qué NO somos (para no dispersarnos).** No somos app de delivery masivo, ni marketplace de todo tipo de comida, ni sistema de punto de venta del restaurante.

**Enfoque de producto elegido:** pedidos y seguimiento **dentro de la aplicación** (enfoque 2 del texto base). WhatsApp queda como canal opcional de aviso.

**Cómo lo vamos a hacer (visión de fases).**
| Fase | Objetivo | Resultado |
|---|---|---|
| Hoy | Aclarar problema, valor y mercado | Estos documentos + entrevistas |
| MVP (examen) | Demostrar el ciclo completo en una zona | Demo con 3 modelos de compra y panel de producción |
| Piloto real (futuro) | Validar con 3–5 restaurantes | Datos de conversión, recompra, disposición a pagar |
| Escala (futuro) | Cuentas de empresa, pagos reales | Nuevo canal B2B (empresa paga) |

---

## 2. Propuesta de valor (versión final para presentar)

**Para el oficinista**
> "Tu almuerzo de toda la semana, resuelto, a mejor precio y sin esperar en la fila."

- Ves menú, precio total y estado del pedido en un solo lugar.
- Cuanto más constante, menos pagas por almuerzo (−10 % semanal, −15 % mensual — supuestos).
- Puedes saltar un día sin perder tu crédito.

**Para el restaurante**
> "Sabe cuánto cocinar mañana: ingresos recurrentes y menos desperdicio."

- Demanda conocida con días o semanas de anticipación.
- Un panel único (adiós libreta y chats).
- Pagas solo cuando vendes (comisión por almuerzo completado — hipótesis).

**Frase de pitch (2 min):** *"Hoy 100 oficinistas se preguntan a las 12:00 dónde comer, y 10 restaurantes cocinan a ciegas. Mediodía conecta ambas cosas el lunes por la mañana."*

---

## 3. Business Model Canvas

| Bloque | Contenido |
|---|---|
| **1. Segmentos de clientes** | **A) Oficinistas** de una zona de oficinas (cliente-usuario, paga por almuerzo/pase). **B) Pequeños restaurantes y comedores** con menú diario (cliente que paga a la plataforma vía comisión). *Futuro:* empresas que subsidian el almuerzo. |
| **2. Propuesta de valor** | A: almuerzo recurrente, económico y confirmado. B: demanda predecible, un solo panel, menos desperdicio, nuevos clientes. (Ver §2.) |
| **3. Canales** | Enlace/QR en edificios y oficinas de la zona; cartel en el mostrador de cada restaurante; WhatsApp de grupos de oficina; web móvil adaptable (PWA opcional). |
| **4. Relación con clientes** | Autoservicio en la app; onboarding asistido a cada restaurante (cara a cara); recordatorios por la app; soporte por WhatsApp en el piloto. |
| **5. Fuentes de ingreso** | Por verificar: **Comisión por almuerzo completado**: 10 % pedido suelto, 8 % pase semanal, 6 % suscripción mensual (supuestos). *Alternativas a validar:* suscripción fija mensual al restaurante; destacado de menú pagado. |
| **6. Recursos clave** | Plataforma web; base de restaurantes de la zona; datos de pedidos y demanda; equipo de 3 personas; relación de confianza con los dueños. |
| **7. Actividades clave** | Captar y activar restaurantes; mantener menús y porciones al día; operar el ciclo del pedido; control de porciones sin sobreventa; medir conversión y recompra. |
| **8. Alianzas clave** | Restaurantes locales; administraciones de edificios/coworkings (difusión); futuro: pasarela de pagos y empresas con beneficios de alimentación. |
| **9. Estructura de costos** | Hosting y base de datos (bajos al inicio); tiempo del equipo; pasarela de pagos (futuro, % por transacción); marketing local (volantes/QR); soporte. |

**Riesgos del modelo (y cómo se mitigan)**
| Riesgo | Mitigación |
|---|---|
| El restaurante no actualiza porciones en plena hora pico | Panel mínimo (2 toques), plato/porciones reutilizables del día anterior |
| La comisión no cabe en el margen de un almuerzo económico | Comisión escalonada baja en suscripción; validar en entrevistas |
| "Huevo y gallina": sin restaurantes no hay oficinistas y viceversa | Empezar por 3–5 restaurantes de **una** zona y sembrar la demanda ahí |
| El cliente no paga por adelantado por desconfianza | Empezar por semana (bajo compromiso), saltar día sin perder crédito |
| Restaurante rechaza o no responde | Plazo de respuesta, aviso y crédito no consumido (RN5) |

---

## 4. Análisis de competidores

### 4.0 Hallazgos para **La Paz, Bolivia** (búsqueda web, dic. 2026)

**Piloto:** La Paz, Bolivia. Moneda: **bolivianos (Bs)**. Zona concreta de oficinas: pendiente (D5).

**Competidores reales encontrados**

| Competidor | Qué encontramos | Fuente |
|---|---|---|
| **PedidosYa** | Líder citado en Bolivia; reporta más de 5.000 comercios aliados en el país. Modelo "basado en comisión por pedido"; el portal de socios **no publica el porcentaje** (varía por contrato). | [DPL News](https://dplnews.com/?p=100428), [Portal socios PedidosYa Bolivia](https://socios.pedidosya.com.bo/es?language=es) |
| **Yaigo / Yummy** | Yaigo (Santa Cruz) fue adquirida por Yummy; en 2026 se reporta su migración a la superapp Yummy. Presencia en La Paz poco clara (antes figuraba "próximamente"). | [Bloomberg Línea](https://www.bloomberglinea.com/2021/10/29/venezuelan-app-yummy-acquires-yaigo-to-speed-up-its-international-expansion/), [Descubre](https://www.descubre.vc/noticia/yummy-llega-a-bolivia-la-superapp-venezolana-absorbe-las-operaciones-de-yaigo-2026-04-25) |
| **Yango Comida** | Se reporta expansión de su delivery a La Paz (sept. 2026): competidor **nuevo y agresivo**. | [Descubre](https://www.descubre.vc/noticia/yango-comida-expande-su-servicio-de-delivery-a-la-paz-bolivia-2026-09-23) |
| **Uber Eats** | Opera en La Paz desde 2019; listado con ~13 restaurantes (poca cobertura). | [Uber Eats La Paz](https://www.ubereats.com/bo-en/location/la-paz) |
| Otras apps menores | Pídeme, Dinki, Patio Service, Ready Delivery (mencionadas en estudio de la UMSA y tiendas de apps). | [Pídeme](https://pideme.online/bolivia), [UMSA](https://ojs.umsa.bo/index.php/umbrales/article/download/954/1055/2633) |
| **Suscripción semanal de almuerzos** | **No se encontró** ningún servicio equivalente en La Paz (búsqueda limitada; puede existir vía WhatsApp/Facebook/Instagram). | — |

**Comisiones.** No hay cifra pública para Bolivia. Referencias de otros países: ~15–20 % con envío propio y ~25–30 % con logística de la app ([guía](https://noticiasffha.com.ar/cuanto-cobra-pedidos-ya-a-los-restaurantes-por-cada-pedido/), [Perú Retail](https://www.peru-retail.com/el-70-de-cevicherias-contratan-repartidores-propios-por-altas-comisiones-en-apps-de-delivery/)). Por verificar: **Hay que preguntar a 2–3 restaurantes de La Paz cuánto pagan realmente.**

**Precios y contexto económico**
- Almuerzo en comedor popular: subió de **Bs 25 a Bs 35** en el mercado Yungas (jun. 2026) por costo de insumos ([Correo del Sur](https://correodelsur.com/economia/20260603/precios-de-alimentos-se-quintuplicaron-en-la-paz.html)).
- Referencia vieja de menú del día en restaurante: ~Bs 30 con sopa, segundo y postre (reseña de [Govinda's](https://www.happycow.net/reviews/govindas-la-paz-22834), sin fecha). Estimación nacional "restaurante barato": ~Bs 20 (may. 2025, [Preciosmundi](https://preciosmundi.com/bolivia/precio-restaurantes)).
- Inflación 2025: **20,4 %** acumulada; el "almuerzo" aparece entre los rubros que más empujan la inflación mensual ([CERES](https://ceresbolivia.org/wp-content/uploads/2026/05/INFLACION-CANASTA-FAMILIAR-Y-CONFLICTIVIDAD-SOCIAL-EN-BOLIVIA-2026-CERES-PABLO-CUBA.pdf)). Hay episodios de desabastecimiento y protestas que afectan mercados ([Los Tiempos](https://www.lostiempos.com/actualidad/economia/20260607/desabastecimiento-maple-huevo-se-vende-bs-70-paz-alto)).

**Implicancias para nuestro modelo (importantes)**
1. **Espacio libre real:** nadie visible ofrece pase semanal/mensual de almuerzo de barrio en La Paz. Es nuestra cuña (por verificar: confirmar con búsqueda en redes).
2. **Riesgo de precio fijo:** con inflación alta y precios que saltan en semanas, **un precio mensual congelado puede dejar al restaurante en pérdida**. Esto favorece el **pase semanal** como modelo central y obliga a que el mensual tenga **cláusula de ajuste** (revisión de precio cada mes, o por 4 semanas con precio de la primera semana).
3. **Logística costosa:** el delivery empuja la comisión al 25–30 %; nuestra recogida a pie/entrega del propio restaurante es una ventaja de costo.
4. **Pagos locales:** en el demo, simular **QR bancario / transferencia / efectivo al recoger** (por verificar: verificar métodos más usados con los entrevistados). Sin pasarela real.
5. **Precios de demo en Bs** (supuestos): almuerzo **Bs 30**; pase semanal **Bs 135** (Bs 27 c/u, −10 %); mensual **Bs 510** (Bs 25,50 c/u, −15 %).

### 4.0.1 Categorías (marco general)

> Las apps concretas de La Paz están arriba; las filas siguientes sirven como marco comparativo. Los ejemplos que no aplican a Bolivia (p. ej. Rappi, Glovo, iFood) deben ignorarse en la presentación.

### 4.1 Mapa de competidores

| Categoría | Ejemplos (verificar disponibilidad local) | Qué hacen bien | Dónde fallan para nuestro caso |
|---|---|---|---|
| **A. Apps de delivery generalistas** | PedidosYa, Rappi, Uber Eats, iFood, Glovo | Enorme base de usuarios, repartidores, pagos integrados | Por verificar: Comisiones altas al restaurante (reportadas entre ~15–30 %) y costo de envío al cliente; no premian la recurrencia; poco pensadas para menú del día barato |
| **B. WhatsApp / llamada directa** | El "canal" real que usan hoy la mayoría de comedores | Gratis, familiar, sin fricción | Sin catálogo comparable, sin estados, todo repetido a mano, pedidos perdidos, sin control de porciones |
| **C. Suscripciones de comida / viandas** | Planes de comida saludable, viandas semanales, kits de comida | Ya educaron al mercado en pagar por semana/mes | Suelen ser caros, de un solo proveedor, entrega a domicilio programada, no son menú del día de barrio |
| **D. Beneficios corporativos de alimentación** | Tarjetas/vales de comida de empresa (tipo Sodexo, Edenred y similares) | Ya existen presupuestos de almuerzo en empresas | Es medio de pago, no resuelve descubrir ni gestionar el pedido; el restaurante pequeño a veces no los acepta |
| **E. Comedores/cantinas y almuerzos fijos** | Cantina de la oficina, "almuerzo ejecutivo" del restaurante de la esquina | Cercanos, conocidos, baratos | Sin visibilidad de menú, sin reserva, sin fidelización estructurada |
| **F. Herramientas para restaurantes** | Catálogos de WhatsApp Business, sistemas POS, menús QR | Digitalizan al restaurante | Miran solo al restaurante, no conectan con la demanda de la zona |

### 4.2 Comparación por criterios (valoración cualitativa propuesta)

Escala: ● fuerte · ◐ parcial · ○ débil. **Es una hipótesis del equipo; hay que contrastarla con la investigación real.**

| Criterio | Delivery generalista | WhatsApp directo | Viandas por suscripción | Vales corporativos | **Mediodía** |
|---|---|---|---|---|---|
| Comparar menús del día y precio total | ◐ | ○ | ○ | ○ | ● |
| Precio bajo para el oficinista | ○ | ● | ○ | ◐ | ● |
| Comisión baja para el restaurante | ○ | ● | ◐ | ◐ | ◐ (a validar) |
| Descuento por recurrencia (semana/mes) | ○ | ○ | ● | ○ | ● |
| Demanda predecible para el restaurante | ○ | ○ | ◐ | ○ | ● |
| Control de porciones / sin sobreventa | ◐ | ○ | ◐ | ○ | ● |
| Seguimiento de estado del pedido | ● | ○ | ◐ | ○ | ● |
| Alcance masivo / marca conocida | ● | ◐ | ◐ | ● | ○ |
| Logística de reparto propia | ● | ○ | ◐ | ○ | ○ (recogida/entrega del restaurante) |

**Lectura:** no ganamos en alcance ni en logística; ganamos en **recurrencia + predictibilidad + hiperlocalidad**. Esa es la cuña de entrada.

### 4.3 Posicionamiento

```
            Precio alto
                │
   Viandas /    │    Delivery
   planes       │    generalista
   saludables   │
 ───────────────┼─────────────── Recurrencia / compromiso
   (baja)       │               (alta)
   WhatsApp /   │   ★ Mediodía
   mostrador    │   (barato + recurrente + local)
                │
            Precio bajo
```

**Declaración de posicionamiento:** *"Para oficinistas que almuerzan fuera con presupuesto ajustado, Mediodía es la plataforma de almuerzo recurrente que, a diferencia de las apps de delivery, premia la constancia con mejor precio y le da al restaurante pequeño demanda conocida."*

### 4.4 Tareas de investigación (cada integrante una categoría)

| Quién | Qué investigar | Entregable |
|---|---|---|
| Integrante 1 | Apps de delivery disponibles en la ciudad: comisión al restaurante, costo de envío, ¿tienen suscripción? | Tabla con capturas y fuentes |
| Integrante 2 | 5 restaurantes de la zona: ¿cómo reciben pedidos?, ¿menú diario?, precio, horarios (visita/entrevista) | Fichas + hallazgos en `docs/05-validacion.md` |
| Integrante 3 | Viandas/suscripciones y vales corporativos locales; precio por almuerzo y condiciones | Tabla comparativa |

Reglas: citar la fuente y la fecha de cada dato; marcar lo que sea estimación.

---

## 5. Supuestos críticos a validar (ordenados por riesgo)

1. El oficinista **pagaría por adelantado** una semana por un 10 % de descuento.
2. El restaurante **acepta una comisión** de ~6–10 % y usa el panel durante la hora pico.
3. El restaurante **gana** con la demanda comprometida (menos desperdicio / más ventas).
4. Hay **suficiente densidad** de oficinistas y restaurantes en la zona piloto.
5. La recogida a pie es aceptable (no se necesita reparto en el MVP).

> Si 1 o 2 resultan falsos en las entrevistas, hay que **ajustar el modelo antes de la spec**, no después.

---

## 6. Decisiones abiertas (resumen)

| ID | Decisión | Recomendación |
|---|---|---|
| D1 | Enfoque 2 (pedido en app), WhatsApp opcional | Sí |
| D2 | ¿3 modelos o 2 (mensual pagado en cuotas semanales)? | 3 modelos; mensual con opción de cuotas |
| D3 | "B2B": ¿solo restaurante paga o también empresas? | Solo restaurante en el MVP |
| D4 | Moneda y precios reales | Validar en entrevistas |
| D5 | Zona piloto y nombre | **Centro de La Paz**; nombre definitivo: **Mediodía**. |
| D6 | Tecnología | Next.js + TypeScript + SQLite (demo) |
| **D7** | ~~Ciudad del piloto~~ → **La Paz, Bolivia (definido)**. Moneda Bs. | ✔ Cerrada |
| **D8** | Dado el riesgo de inflación: ¿el modelo central es el **pase semanal** y el mensual lleva ajuste de precio? | ✔ **Aprobado**: pase semanal = modelo central y producto estrella del demo; mensual = 4 semanas con precio de la primera semana y revisión al renovar; pedido del día = puerta de entrada. |
