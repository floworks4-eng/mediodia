# 10 · Cómo funciona el backend

## Idea general

```
Pantallas (src/components) → estado (src/store) → API (app/api) → reglas (src/domain) → Postgres (Supabase)
```

- **Las reglas viven en un solo lugar**, `src/domain`: son funciones puras que reciben los datos y devuelven datos nuevos. Las usan igual el servidor y el navegador.
- **Todo cambio es una "acción"** (`src/domain/acciones.ts`): primero se comprueba quién la pide y después se aplica la regla.
- **Sin base configurada o sin datos**, la app sigue funcionando en el navegador. El botón "Demo" indica dónde están los datos.

## Rutas

| Ruta | Para qué |
|---|---|
| `POST /api/sesion` | Elegir el usuario de demostración (cookie firmada) |
| `GET /api/estado?rol=` | Leer solo lo que ese rol puede ver |
| `POST /api/demo` y `DELETE /api/demo` | Cambiar el reloj de la demo y reiniciar los datos |
| `POST /api/acciones` | Pedir, aceptar, contratar, saltar, configurar… |
| `GET /api/catalogo` | Catálogo con filtros `q`, `categoria`, `zona`, `max`, `modalidad` |

## Cómo se evita vender dos veces la última porción

La tabla `config_demo` tiene un número de **versión**. El servidor lee los datos con su versión, aplica la regla y guarda con `guardar_estado(versión, datos)`. Si otra petición guardó antes, la versión ya no coincide, no se guarda nada y la regla se vuelve a aplicar sobre los datos nuevos; ahí la porción ya figura agotada. Todo el guardado es una sola transacción.

Es una solución pensada para el tamaño de la demo: lee y escribe todo el estado. Con muchos restaurantes habría que leer y guardar solo lo que cambia.

## Seguridad

- Las tablas tienen RLS; solo la carta es de lectura pública.
- `leer_estado` y `guardar_estado` solo las puede llamar el servidor con la clave secreta.
- La sesión es de demostración (sin contraseña), con la cookie firmada para que no se pueda cambiar de usuario editándola.

## Decisiones y límites conocidos

- El pedido suelto no tiene hora límite (se pide a la hora del almuerzo); la hora límite rige para elegir y saltar en los pases.
- Un día saltado se puede **reprogramar** a otro día de la semana con cupo (ese día lleva dos almuerzos), siempre que el día saltado no haya pasado.
- La comisión se registra al entregar: el pedido suelto al pasar a «entregado» y el pase con «Entregar hoy».
- Zod comprueba la forma de lo que llega a `/api/acciones` y `/api/sesion`; las reglas de negocio se comprueban después.
- La demo tiene una sola semana: no hay feriados ni contratación para la semana siguiente, y la mensual muestra la primera semana de cuatro.
- El cobro de un pedido se registra cuando el restaurante lo acepta.

## Puesta en marcha con la base

1. Aplicar en orden los archivos de `supabase/migrations/` (SQL Editor de Supabase).
2. Copiar `.env.example` como `.env.local` y poner la clave secreta.
3. Cargar restaurantes y platos: `select public.cargar_demo();` en el SQL Editor.

## Pruebas

`npm test` levanta un Postgres en memoria con las migraciones reales (PGlite), así que no necesita la clave ni toca los datos de Supabase.
