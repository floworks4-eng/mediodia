import { leer } from "@/server/datos";
import { fallo, sinBase } from "@/server/respuestas";
import { abrirSesion, esRol } from "@/server/sesion";
import { configurada, rpc } from "@/server/supabase";

export async function POST(req: Request) {
  if (!configurada) return sinBase();
  const { rol, id } = await req.json().catch(() => ({}));
  if (!esRol(rol)) return fallo(400, "Rol inválido");
  const actual = await leer(rpc);
  if (!actual) return sinBase();
  const lista = rol === "oficinista" ? actual.estado.usuarios : actual.estado.restaurantes;
  const elegido = lista.find((x) => x.id === id) ?? (id ? undefined : lista[0]);
  if (!elegido) return fallo(404, "No existe");
  await abrirSesion({ rol, id: elegido.id });
  return Response.json({ id: elegido.id });
}
