import { describe, expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { avisosDe, gastoDe } from "@/domain/avisos";

describe("avisos y gasto del cliente (RF-10, RF-11)", () => {
  const base = semilla();
  const pedido = { ...base.pedidos[0], id: "p1", usuarioId: "u-ana", totalBs: 30 };

  it("avisa cuando cambia el estado y cada cambio es un aviso distinto", () => {
    const listo = { ...base, pedidos: [{ ...pedido, estado: "listo" as const }] };
    expect(avisosDe(listo, "u-ana").map((a) => a.id)).toEqual(["p1:listo"]);
    expect(avisosDe(listo, "u-diego")).toEqual([]);
    const pendiente = { ...base, pedidos: [{ ...pedido, estado: "pendiente" as const }] };
    expect(avisosDe(pendiente, "u-ana")).toEqual([]);
  });

  it("suma solo lo aceptado", () => {
    const e = {
      ...base,
      pases: [],
      pedidos: [
        { ...pedido, estado: "entregado" as const },
        { ...pedido, id: "p2", estado: "rechazado" as const },
      ],
    };
    expect(gastoDe(e, "u-ana")).toEqual({ pedidos: 1, pases: 0, totalBs: 30 });
  });
});
