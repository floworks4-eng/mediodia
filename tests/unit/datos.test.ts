import { describe, expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { leer } from "@/server/datos";
import { basePrueba } from "../apoyo/basePrueba";

describe("datos de demostración en la base (T04)", () => {
  it("carga restaurantes, platos y pedidos, y se puede repetir sin duplicar", async () => {
    const { rpc } = await basePrueba({ conCarta: false });
    await rpc("cargar_demo");
    await rpc("cargar_demo");
    const { estado } = (await leer(rpc))!;
    const esperado = semilla();
    expect(estado.restaurantes.map((r) => r.id)).toEqual(esperado.restaurantes.map((r) => r.id));
    expect(estado.restaurantes.flatMap((r) => r.platos)).toHaveLength(
      esperado.restaurantes.flatMap((r) => r.platos).length,
    );
    expect(estado.pedidos).toHaveLength(esperado.pedidos.length);
    expect(estado.usuarios).toHaveLength(6);
    expect(estado.reloj).toEqual(esperado.reloj);
  });
});
