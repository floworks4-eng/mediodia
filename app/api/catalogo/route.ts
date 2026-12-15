import { semilla } from "@/data/semilla";
import { filtrarCatalogo } from "@/domain/catalogo";
import { leer } from "@/server/datos";
import { configurada, rpc } from "@/server/supabase";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const actual = configurada ? await leer(rpc) : null;
  const modalidad = p.get("modalidad");
  return Response.json({
    restaurantes: filtrarCatalogo((actual?.estado ?? semilla()).restaurantes, {
      q: p.get("q") ?? undefined,
      categoria: p.get("categoria") ?? undefined,
      zona: p.get("zona") ?? undefined,
      maxBs: Number(p.get("max")) || undefined,
      modalidad: modalidad === "recoger" || modalidad === "entrega" ? modalidad : undefined,
    }),
  });
}
