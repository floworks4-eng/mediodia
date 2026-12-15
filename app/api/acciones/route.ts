import { ejecutar, vista, type Accion } from "@/domain/acciones";
import { cambiar } from "@/server/datos";
import { fallo, sinBase } from "@/server/respuestas";
import { esRol, leerSesion } from "@/server/sesion";
import { configurada, rpc } from "@/server/supabase";

export async function POST(req: Request) {
  if (!configurada) return sinBase();
  // Solo JSON: un formulario de otro sitio no puede mandar acciones.
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fallo(415, "Formato inválido");
  const cuerpo = await req.json().catch(() => null);
  if (!esRol(cuerpo?.rol) || typeof cuerpo.accion?.tipo !== "string") return fallo(400, "Petición inválida");
  const actor = await leerSesion(cuerpo.rol);
  if (!actor) return fallo(401, "Inicia sesión");
  try {
    const efecto = await cambiar(rpc, (estado) => ejecutar(estado, actor, cuerpo.accion as Accion));
    if (!efecto) return sinBase();
    return Response.json({
      estado: vista(efecto.estado, actor),
      error: efecto.error,
      pedidoId: efecto.pedidoId,
    });
  } catch (e) {
    console.error(e);
    return fallo(500, "No se pudo guardar el cambio");
  }
}
