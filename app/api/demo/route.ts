// Controles de la demo con base de datos (T60): reloj simulado y reinicio.

import { cambiarDia, vencerPedidos } from "@/domain/operaciones";
import { cambiar } from "@/server/datos";
import { fallo, sinBase } from "@/server/respuestas";
import { leerSesion } from "@/server/sesion";
import { configurada, rpc } from "@/server/supabase";
import { validarReloj } from "@/server/validacion";

/** Solo quien ya entró a la demo, con cualquiera de los dos roles. */
const enDemo = async () => Boolean((await leerSesion("oficinista")) ?? (await leerSesion("restaurante")));

const esJson = (req: Request) => req.headers.get("content-type")?.startsWith("application/json");

export async function POST(req: Request) {
  if (!configurada) return sinBase();
  if (!esJson(req)) return fallo(415, "Formato inválido");
  if (!(await enDemo())) return fallo(401, "Inicia sesión");
  const reloj = validarReloj(await req.json().catch(() => null));
  if (!reloj) return fallo(400, "Petición inválida");
  try {
    const hecho = await cambiar(rpc, (e) => ({
      estado: vencerPedidos({ ...cambiarDia(e, reloj.dia), reloj }),
    }));
    return hecho ? Response.json({ ok: true }) : sinBase();
  } catch (e) {
    console.error(e);
    return fallo(500, "No se pudo cambiar el reloj");
  }
}

export async function DELETE(req: Request) {
  if (!configurada) return sinBase();
  // El navegador manda el origen: otra página no puede reiniciar la demo.
  const origen = req.headers.get("origin");
  if (origen && new URL(origen).host !== req.headers.get("host")) return fallo(403, "No autorizado");
  if (!(await enDemo())) return fallo(401, "Inicia sesión");
  try {
    await rpc("cargar_demo");
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return fallo(500, "No se pudo reiniciar la demo");
  }
}
