import { leer } from "@/server/datos";
import { fallo, sinBase } from "@/server/respuestas";
import { abrirSesion } from "@/server/sesion";
import { configurada, rpc } from "@/server/supabase";
import { validarSesion } from "@/server/validacion";

export async function POST(req: Request) {
  if (!configurada) return sinBase();
  const cuerpo = validarSesion(await req.json().catch(() => null));
  if (!cuerpo) return fallo(400, "Petición inválida");
  const { rol, id } = cuerpo;
  const actual = await leer(rpc);
  if (!actual) return sinBase();
  const lista = rol === "oficinista" ? actual.estado.usuarios : actual.estado.restaurantes;
  const elegido = lista.find((x) => x.id === id) ?? (id ? undefined : lista[0]);
  if (!elegido) return fallo(404, "No existe");
  await abrirSesion({ rol, id: elegido.id });
  return Response.json({ id: elegido.id });
}
