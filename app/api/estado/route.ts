import { vista } from "@/domain/acciones";
import { leer } from "@/server/datos";
import { fallo, sinBase } from "@/server/respuestas";
import { esRol, leerSesion } from "@/server/sesion";
import { configurada, rpc } from "@/server/supabase";

export async function GET(req: Request) {
  if (!configurada) return sinBase();
  const rol = new URL(req.url).searchParams.get("rol");
  if (!esRol(rol)) return fallo(400, "Rol inválido");
  const actor = await leerSesion(rol);
  if (!actor) return fallo(401, "Inicia sesión");
  const actual = await leer(rpc);
  return actual ? Response.json({ estado: vista(actual.estado, actor) }) : sinBase();
}
