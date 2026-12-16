# 09 · Guion del Demo Day (15 minutos)

> Sigue la estructura de la tarea «Examen Final» en Canvas. Lo que va en *(cursiva)* es acción.

| Tiempo | Etapa | Quién |
|---|---|---|
| 0:00–2:00 | Elevator Pitch | Vale |
| 2:00–5:00 | Proceso: SDD, GitFlow y decisiones | Leo |
| 5:00–11:00 | Demo en vivo | Vale (2 min), Julia (2,5), Leo (1,5) |
| 11:00–13:00 | Validación y futuro | Julia |
| 13:00–15:00 | Preguntas | Los tres |

## La web es la presentación

Se proyecta `/` (la portada) y se avanza bajando. Los enlaces de arriba saltan a cada parte. En `docs/presentacion.pdf` hay una copia de respaldo.

| Momento | En pantalla |
|---|---|
| Pitch: inicio | «Es mediodía en La Paz» y «¿Por qué mediodía?» |
| Pitch: problema | «Un problema de todos los días» y «Dos lados del mismo mostrador» |
| Pitch: solución | «De las 9:00 a las 12:30» y «Tres formas de almorzar» |
| Demo en vivo | Botón **Abrir la app** |
| Futuro, después de la demo | Enlace **Ingresos** y el cierre «Mañana a las 12:30» |

La barra espaciadora o Av Pág avanzan. Las secciones con animación necesitan varios toques: ensayarlo.

## Antes de empezar

1. `npm run dev`. Abrir pestañas: `/`, `/app`, `/negocio/pedidos`, GitHub y `docs/`.
2. En `/app`: **Demo** → **Reiniciar**. Mirar en ese panel dónde están los datos (navegador o base).
3. En `/negocio/pedidos`: **Demo** → Restaurante → **La Olla de Doña Tere**.
4. Terminal lista con `npm test`. Capturas o video de respaldo.
5. Ensayar con la misma configuración del día de la defensa.

---

## 0:00–2:00 · Elevator Pitch · VALE

*(Portada de `/`.)*

**Problema.** Son las doce en La Paz. Sales de la oficina con poco tiempo, haces fila y, cuando te toca, el plato que querías se acabó. Al otro lado del mostrador, un restaurante decidió temprano cuánto cocinar sin saber cuánta gente iba a llegar: si cocina de más, bota comida; si cocina de menos, pierde ventas.

**A quién afecta.** A quien trabaja fuera de casa y a los pequeños restaurantes del Centro. En el mercado Yungas, algunos almuerzos pasaron de 25 a 35 bolivianos: nadie tiene margen para perder.

**Solución.** Somos **mediodía**. Antes del mediodía conectamos a los dos: eliges restaurante, reservas tu plato y el restaurante cocina sabiendo cuántas porciones ya tiene pedidas. Puedes pedir por día, con un pase semanal o mensual.

**Por qué es distinto.** El delivery resuelve el transporte. Nosotros resolvemos la incertidumbre: tu porción queda asegurada y el restaurante recibe demanda por adelantado, además de un sistema para administrar su negocio.

**Por qué usarlo.** El oficinista ahorra tiempo y paga menos con el pase. El restaurante bota menos. Y en Bolivia ya es normal pagar desde el celular: hubo 891 millones de operaciones con QR en 2025.

Mediodía. Tu almuerzo, asegurado.

---

## 2:00–5:00 · Proceso · LEO

*(Mostrar `docs/`.)*

**SDD.** Seguimos descubrimiento, especificación, plan, tareas, implementación y validación. Cada fase tiene su documento en Markdown: qué problema hay, qué reglas tiene el negocio, cómo se construye, quién hace qué y cómo se comprueba. Cuando algo cambió, actualizamos el documento.

Somos honestos con el proceso: la especificación se escribió antes de programar, pero una primera demo visual salió antes de que los tres la firmáramos. La próxima vez la aprobamos primero.

*(Mostrar GitHub: pull requests y ramas.)*

**GitFlow.** Un repositorio, tres cuentas. `main` es la versión estable, `develop` la integración y cada tarea va en una rama `feature/*` con su pull request. Al final, las ramas `release/*` y las etiquetas, hoy `v1.1.6`.

**Decisiones.** App web, porque entra con un enlace. Next.js y TypeScript, para tener pantallas y API en un proyecto. Las reglas de negocio son funciones separadas que usan igual el navegador y el servidor. Supabase, con PostgreSQL. Sin pagos reales: se simulan.

**IA.** Usamos Claude Code como colaborador técnico. Las decisiones son nuestras.

---

## 5:00–11:00 · Demo en vivo

### 5:00–7:00 · VALE · Cliente

*(Abrir La Olla de Doña Tere.)* Es mediodía y Ana quiere almorzar. Ve la carta, el precio y las porciones que quedan.

*(Agregar Sajta de pollo → Ver tu pedido → Confirmar.)* Elige recoger, la hora y el pago simulado. El sol muestra el avance.

*(La Olla → Pase semanal → Contratar por Bs 135 → Mi pase.)* Para no decidir cada día, contrata la semana: cinco almuerzos con 10 % de descuento.

*(Saltar un día.)* Si un día no va, lo salta y ese plato no se cocina.

### 7:00–9:30 · JULIA · Restaurante

*(`/negocio/pedidos`.)* Aquí llegó el pedido de Ana. *(Aceptar.)* Se descuentan las porciones. *(Mostrar `/app`: cambió solo. Volver: Marcar listo, Entregar.)*

*(Resumen → Carta → Clientes → Finanzas.)* Cuánto cocinar hoy, carta y stock, clientes con pase y cierre del día. Las ventas son datos simulados.

### 9:30–11:00 · LEO · Casos difíciles

*(`/app` → Mi pase → Demo → 10:45.)* Después de las 10:30 el lunes queda cerrado; el martes todavía se puede cambiar.

*(Terminal: `npm test`.)* ¿Y si dos personas piden la última porción? El servidor guarda con un número de versión: si otro guardó antes, vuelve a aplicar la regla y la porción ya figura agotada. Un doble toque genera un solo pedido. Aquí están las pruebas.

---

## 11:00–13:00 · Validación y futuro · JULIA

*(Abrir `docs/05-validacion.md`.)* Cada criterio de aceptación tiene su resultado y su evidencia. Tenemos 67 pruebas automáticas que pasan, la app se instaló desde cero y se revisó a 360 píxeles. Los criterios que no cumplimos están marcados como no implementados.

Aprendimos que una pantalla que se ve bien no garantiza que la regla funcione, y que hay que comprobar las cifras: algunas no pudimos verificarlas.

Falta probar con personas reales y confirmar precio y comisión. Lo siguiente: entrevistas, piloto en el Centro de La Paz y pagos reales.

---

## 13:00–15:00 · Preguntas

Cualquiera puede recibir preguntas de código, tecnología, SDD o GitFlow. Los tres deben saber responder:

| Pregunta | Respuesta corta |
|---|---|
| ¿Qué es SDD? | Acordar por escrito qué se construye y cómo se comprueba, antes de programar. |
| ¿Para qué sirve `develop`? | Junta las tareas terminadas antes de pasarlas a `main`. |
| ¿Cómo evitan la sobreventa? | Versión de los datos y una sola transacción al guardar. |
| ¿Qué es idempotencia? | La misma solicitud dos veces produce un solo pedido. |
| ¿Qué hizo cada uno? | Cada persona muestra sus propios commits y explica ese código. |
| ¿Por qué Bs 30 si algunos almuerzos cuestan Bs 35? | Es un supuesto de la demo, sin validar. |
| ¿Ya lo probaron usuarios? | Todavía no. |

> Antes de ensayar: actualizar las frases sobre pruebas, usuarios y versión según lo que de verdad se haya hecho.
