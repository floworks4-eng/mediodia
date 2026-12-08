import { describe, expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { descontarPorciones } from "@/domain/inventario";
import {
  aceptarPedido,
  avanzarPedido,
  contratarPase,
  crearPedido,
  elegirPlato,
  produccion,
  saltarDia,
} from "@/domain/operaciones";
import { precioPase, precioPorAlmuerzo, totalPedido } from "@/domain/precios";
import { bs } from "@/lib/formato";
import type { EstadoDemo } from "@/domain/tipos";

const AHORA = "2026-12-07T09:15:00";

function pedir(
  estado: EstadoDemo,
  platoId: string,
  cantidad: number,
  key: string,
  restauranteId = "r-fogon",
) {
  const r = crearPedido(estado, {
    usuarioId: "u-ana",
    restauranteId,
    platoId,
    cantidad,
    modalidad: "recoger",
    idempotencyKey: key,
    ahora: AHORA,
  });
  if (!r.ok) throw new Error(r.error);
  return r.valor;
}

describe("precios (RN0, D8)", () => {
  it("pase semanal: 5 almuerzos de Bs 30 con 10 % de descuento = Bs 135", () => {
    expect(precioPase(30, "semanal")).toBe(135);
    expect(precioPorAlmuerzo(30, "semanal")).toBe(27);
  });
  it("suscripción mensual: 20 almuerzos con 15 % de descuento = Bs 510", () => {
    expect(precioPase(30, "mensual")).toBe(510);
    expect(precioPorAlmuerzo(30, "mensual")).toBe(25.5);
  });
  it("total de pedido suma costo de entrega", () => {
    expect(totalPedido(30, 2, 5)).toBe(65);
  });
  it("formatea montos en bolivianos", () => {
    expect(bs(30)).toBe("Bs 30");
    expect(bs(25.5)).toBe("Bs 25,50");
  });
});

describe("inventario sin sobreventa (RN1)", () => {
  const plato = semilla().restaurantes[1].platos[2]; // Pique macho, 3 porciones

  it("descuenta cuando alcanza y marca agotado en cero", () => {
    const r = descontarPorciones(plato, 3);
    expect(r.ok && r.valor.porcionesDisp).toBe(0);
    expect(r.ok && r.valor.agotado).toBe(true);
  });
  it("rechaza si no alcanzan las porciones", () => {
    expect(descontarPorciones(plato, 4).ok).toBe(false);
  });
});

describe("pedido del día", () => {
  it("es idempotente: el mismo intento no crea dos pedidos (RN8)", () => {
    const a = pedir(semilla(), "p-sajta", 1, "clave-1");
    const b = pedir(a.estado, "p-sajta", 1, "clave-1");
    expect(b.estado.pedidos).toHaveLength(1);
    expect(b.pedido.id).toBe(a.pedido.id);
  });

  it("dos pedidos por la última porción: solo uno se confirma (CA-04)", () => {
    let estado = semilla();
    estado = pedir(estado, "p-pique", 2, "k1").estado;
    estado = pedir(estado, "p-pique", 1, "k2").estado;
    estado = pedir(estado, "p-pique", 1, "k3").estado; // 4 pedidas, hay 3
    const [p3, p2, p1] = estado.pedidos;
    estado = aceptarPedido(estado, p1.id).estado;
    estado = aceptarPedido(estado, p2.id).estado;
    const ultimo = aceptarPedido(estado, p3.id);
    expect(ultimo.error).toMatch(/agotado/);
    const pique = ultimo.estado.restaurantes[1].platos[2];
    expect(pique.porcionesDisp).toBe(0);
    expect(ultimo.estado.pedidos.find((p) => p.id === p3.id)?.estado).toBe("rechazado");
  });

  it("avanza confirmado → listo → entregado", () => {
    let estado = pedir(semilla(), "p-sajta", 1, "k").estado;
    const id = estado.pedidos[0].id;
    estado = aceptarPedido(estado, id).estado;
    estado = avanzarPedido(avanzarPedido(estado, id), id);
    expect(estado.pedidos[0].estado).toBe("entregado");
  });
});

describe("pases (RN0, RN2, RN7)", () => {
  const contratar = (estado: EstadoDemo) => {
    const r = contratarPase(estado, {
      usuarioId: "u-ana",
      restauranteId: "r-julia",
      tipo: "semanal",
      ahora: AHORA,
    });
    if (!r.ok) throw new Error(r.error);
    return r.valor;
  };

  it("fija el precio al contratar y crea 5 créditos", () => {
    const { pase } = contratar(semilla());
    expect(pase.precioPactadoBs).toBe(135);
    expect(pase.creditos).toHaveLength(5);
  });

  it("no permite dos pases en el mismo restaurante", () => {
    const { estado } = contratar(semilla());
    const r = contratarPase(estado, {
      usuarioId: "u-ana",
      restauranteId: "r-julia",
      tipo: "mensual",
      ahora: AHORA,
    });
    expect(r.ok).toBe(false);
  });

  it("después de la hora límite no se puede cambiar el plato del día", () => {
    const { estado, pase } = contratar(semilla());
    const tarde = { ...estado, reloj: { dia: 0 as const, hora: "11:00" } };
    expect(elegirPlato(tarde, pase.id, 0, "p-aji").ok).toBe(false);
    expect(elegirPlato(tarde, pase.id, 1, "p-aji").ok).toBe(true);
  });

  it("producción suma pedidos confirmados y créditos de pases", () => {
    const { estado, pase } = contratar(semilla());
    const r = elegirPlato(estado, pase.id, 0, "p-aji");
    if (!r.ok) throw new Error(r.error);
    let e = pedir(r.valor, "p-aji", 2, "k", "r-julia").estado;
    e = aceptarPedido(e, e.pedidos[0].id).estado;
    const aji = produccion(e, "r-julia", 0).find((l) => l.plato.id === "p-aji")!;
    expect(aji).toMatchObject({ sueltos: 2, pases: 1, total: 3 });
  });

  it("un día saltado no se cocina", () => {
    const { estado, pase } = contratar(semilla());
    const r = saltarDia(estado, pase.id, 2);
    if (!r.ok) throw new Error(r.error);
    expect(produccion(r.valor, "r-julia", 2).reduce((s, l) => s + l.pases, 0)).toBe(0);
  });
});
