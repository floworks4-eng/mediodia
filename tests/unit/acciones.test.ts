import { describe, expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { ejecutar, vista, type Accion, type Actor } from "@/domain/acciones";
import { filtrarCatalogo } from "@/domain/catalogo";
import { pasesDelDia, precioVigente, produccion, vencerPedidos } from "@/domain/operaciones";
import type { EstadoDemo } from "@/domain/tipos";

const ana: Actor = { rol: "oficinista", id: "u-ana" };
const diego: Actor = { rol: "oficinista", id: "u-diego" };
const casa: Actor = { rol: "restaurante", id: "casa-illimani" };
const otro: Actor = { rol: "restaurante", id: "olla-tere" };

/** Lunes a primera hora, sin pedidos y con todas las porciones. */
function limpio(): EstadoDemo {
  const e = semilla();
  return {
    ...e,
    reloj: { dia: 0, hora: "08:00" },
    pedidos: [],
    pagos: [],
    comisiones: [],
    restaurantes: e.restaurantes.map((r) => ({
      ...r,
      platos: r.platos.map((p) => ({ ...p, porcionesDisp: p.porcionesTotal, agotado: false })),
    })),
  };
}

const pedir = (key: string, cantidad = 1): Accion => ({
  tipo: "pedir",
  restauranteId: "casa-illimani",
  lineas: [{ platoId: "casa-illimani-p1", cantidad }],
  modalidad: "entrega",
  hora: "12:30",
  pago: "qr",
  idempotencyKey: key,
});

function ok(estado: EstadoDemo, actor: Actor, accion: Accion): EstadoDemo {
  const r = ejecutar(estado, actor, accion);
  expect(r.error).toBeUndefined();
  return r.estado;
}

describe("pedidos", () => {
  it("CA-02 y CA-13: total con entrega y un solo pedido aunque se envíe dos veces", () => {
    const una = ok(limpio(), ana, pedir("a1", 2));
    const dos = ok(una, ana, pedir("a1", 2));
    expect(dos.pedidos).toHaveLength(1);
    const r = dos.restaurantes[0];
    expect(dos.pedidos[0].totalBs).toBe(r.platos[0].precioBs * 2 + r.costoEntregaBs);
    expect(dos.pedidos[0].estado).toBe("pendiente");
  });

  it("CA-05: sin respuesta en 10 minutos vence y no se cobra", () => {
    const e = ok(limpio(), ana, pedir("a1"));
    const nueve = vencerPedidos({ ...e, reloj: { dia: 0, hora: "08:09" } });
    expect(nueve.pedidos[0].estado).toBe("pendiente");
    const diez = vencerPedidos({ ...e, reloj: { dia: 0, hora: "08:10" } });
    expect(diez.pedidos[0].estado).toBe("vencido");
    expect(diez.pagos).toHaveLength(0);
  });

  it("el cobro se registra al aceptar; el efectivo se paga al entregar", () => {
    let e = ok(limpio(), ana, { ...pedir("a1"), pago: "efectivo" } as Accion);
    const id = e.pedidos[0].id;
    expect(e.pagos).toHaveLength(0);
    e = ok(e, casa, { tipo: "aceptar", pedidoId: id });
    expect(e.pagos.map((p) => p.estado)).toEqual(["pendiente"]);
    e = ok(e, casa, { tipo: "avanzar", pedidoId: id });
    e = ok(e, casa, { tipo: "avanzar", pedidoId: id });
    expect(e.pagos.map((p) => p.estado)).toEqual(["pagado"]);
  });
});

describe("pases", () => {
  const contratar: Accion = { tipo: "contratar", restauranteId: "casa-illimani", pase: "semanal", cuotas: 1 };

  it("CA-06 y CA-07: 5 créditos, un pago, y no dos pases iguales", () => {
    const e = ok(limpio(), ana, contratar);
    expect(e.pases[0].creditos).toHaveLength(5);
    expect(e.pagos.map((p) => p.montoBs)).toEqual([e.pases[0].precioPactadoBs]);
    expect(ejecutar(e, ana, contratar).error).toContain("Ya tienes un pase");
  });

  it("CA-08: sin elegir plato, pasada la hora límite se cocina el plato por defecto", () => {
    const e = ok(limpio(), ana, contratar);
    const tarde = { ...e, reloj: { dia: 0 as const, hora: "10:30" } };
    const r = tarde.restaurantes[0];
    const linea = produccion(tarde, r.id, 0).find((l) => l.plato.id === r.platoDefectoId);
    expect(linea?.pases).toBe(1);
    const cambiar: Accion = { tipo: "elegir", paseId: e.pases[0].id, dia: 0, platoId: "casa-illimani-p2" };
    expect(ejecutar(tarde, ana, cambiar).error).toContain("10:30");
  });

  it("CA-10: el miércoles saltado libera la porción y pasa al jueves", () => {
    let e = ok(limpio(), ana, contratar);
    const paseId = e.pases[0].id;
    const platoId = e.restaurantes[0].platoDefectoId;
    const porciones = (x: EstadoDemo, d: 2 | 3) =>
      produccion(x, "casa-illimani", d).find((l) => l.plato.id === platoId)!.pases;
    e = ok(e, ana, { tipo: "saltar", paseId, dia: 2 });
    expect(porciones(e, 2)).toBe(0);
    e = ok(e, ana, { tipo: "reprogramar", paseId, dia: 2, destino: 3 });
    expect(porciones(e, 3)).toBe(2);
    expect(pasesDelDia(e, "casa-illimani", 3)).toBe(2);
    expect(ejecutar(e, ana, { tipo: "reprogramar", paseId, dia: 2, destino: 4 }).error).toBeDefined();
    expect(ejecutar(e, ana, { tipo: "saltar", paseId, dia: 3 }).error).toContain("reprogramado");
  });

  it("CA-10: sin cupo en el día de llegada no se reprograma", () => {
    const lleno = ok(limpio(), casa, { tipo: "configurar", ajustes: { cupoPasesDia: 1 } });
    let e = ok(lleno, ana, contratar);
    e = ok(e, ana, { tipo: "saltar", paseId: e.pases[0].id, dia: 2 });
    const r = ejecutar(e, ana, { tipo: "reprogramar", paseId: e.pases[0].id, dia: 2, destino: 3 });
    expect(r.error).toContain("cupo");
  });

  it("CA-16: entregar un almuerzo semanal de Bs 27 registra Bs 2,16, una sola vez", () => {
    const platoId = "casa-illimani-p1";
    const barato = ok(limpio(), casa, { tipo: "editarPlato", platoId, cambios: { precioBs: 30 } });
    let e = ok(barato, ana, contratar);
    const entregar: Accion = { tipo: "entregarPase", paseId: e.pases[0].id };
    expect(ejecutar(e, otro, entregar).error).toBeDefined();
    e = ok(e, casa, entregar);
    expect(e.comisiones).toMatchObject([{ baseBs: 27, tasa: 0.08, montoBs: 2.16 }]);
    expect(ejecutar(e, casa, entregar).error).toContain("ya se entregó");
  });

  it("CA-09: cambiar plato antes de la hora límite sí, después no; saltar usa la suya", () => {
    const e = ok(limpio(), ana, contratar);
    const paseId = e.pases[0].id;
    const elegir: Accion = { tipo: "elegir", paseId, dia: 0, platoId: "casa-illimani-p2" };
    expect(ejecutar(e, ana, elegir).error).toBeUndefined();
    const tarde = { ...e, reloj: { dia: 0 as const, hora: "10:30" } };
    expect(ejecutar(tarde, ana, elegir).error).toContain("10:30");
    const despuesDeSaltar = { ...e, reloj: { dia: 0 as const, hora: "09:00" } };
    expect(ejecutar(despuesDeSaltar, ana, { tipo: "saltar", paseId, dia: 0 }).error).toContain("09:00");
    expect(ejecutar(despuesDeSaltar, ana, { tipo: "saltar", paseId, dia: 2 }).error).toBeUndefined();
  });

  it("CA-12: sin cupo no se contrata y se dice qué día", () => {
    const lleno = ok(limpio(), casa, { tipo: "configurar", ajustes: { cupoPasesDia: 1 } });
    const e = ok(lleno, ana, contratar);
    expect(ejecutar(e, diego, contratar).error).toContain("lunes");
  });

  it("CA-14: con un pago fallido el pase se suspende y libera el cupo", () => {
    let e = ok(limpio(), ana, { ...contratar, pase: "mensual", cuotas: 4 } as Accion);
    expect(e.pagos.map((p) => p.estado)).toEqual(["pagado", "pendiente", "pendiente", "pendiente"]);
    e = ok(e, ana, { tipo: "fallarPago", paseId: e.pases[0].id });
    expect(e.pases[0].estado).toBe("suspendido");
    expect(pasesDelDia(e, "casa-illimani", 1)).toBe(0);
    expect(produccion(e, "casa-illimani", 1).reduce((s, l) => s + l.pases, 0)).toBe(0);
  });

  it("CA-15: el mensual contratado conserva su precio; renovar muestra el nuevo", () => {
    let e = ok(limpio(), ana, { ...contratar, pase: "mensual" } as Accion);
    const pactado = e.pases[0].precioPactadoBs;
    e = ok(e, casa, { tipo: "editarPlato", platoId: "casa-illimani-p1", cambios: { precioBs: 40 } });
    expect(e.pases[0].precioPactadoBs).toBe(pactado);
    expect(precioVigente(e.restaurantes[0], "mensual")).toBeGreaterThan(pactado);
  });

  it("el descuento del restaurante está limitado al 25 %", () => {
    const r = ejecutar(limpio(), casa, {
      tipo: "configurar",
      ajustes: { descuentos: { semanal: 0.5, mensual: 0.15 } },
    });
    expect(r.error).toContain("25");
  });
});

describe("permisos (CA-17)", () => {
  const conPedido = () => ok(limpio(), ana, pedir("a1"));

  it("nadie ve ni toca pedidos ajenos", () => {
    const e = conPedido();
    const pedidoId = e.pedidos[0].id;
    expect(vista(e, diego).pedidos).toHaveLength(0);
    expect(vista(e, otro).pedidos).toHaveLength(0);
    expect(vista(e, casa).pedidos).toHaveLength(1);
    expect(ejecutar(e, diego, { tipo: "cancelar", pedidoId }).error).toBe("No autorizado");
    expect(ejecutar(e, otro, { tipo: "aceptar", pedidoId }).error).toBe("No autorizado");
    expect(ejecutar(e, ana, { tipo: "aceptar", pedidoId }).error).toBe("No autorizado");
  });

  it("la clave de otro no devuelve su pedido", () => {
    expect(ejecutar(conPedido(), diego, pedir("a1")).error).toBeDefined();
  });

  it("un cliente no ve de quién son los pases ni las ventas del restaurante", () => {
    const e = ok(limpio(), ana, {
      tipo: "contratar",
      restauranteId: "casa-illimani",
      pase: "semanal",
      cuotas: 1,
    });
    const v = vista(e, diego);
    expect(v.pases.map((p) => [p.usuarioId, p.clienteNombre])).toEqual([["otro", ""]]);
    expect(v.pagos).toHaveLength(0);
    expect(v.restaurantes.every((r) => r.historial.length === 0)).toBe(true);
  });
});

describe("catálogo (CA-01)", () => {
  it("filtra por texto sin tildes, presupuesto y modalidad", () => {
    const todos = limpio().restaurantes;
    const r = filtrarCatalogo(todos, { q: "dona tere" });
    expect(r.map((x) => x.id)).toEqual(["olla-tere"]);
    const baratos = filtrarCatalogo(todos, { maxBs: 30, modalidad: "recoger" });
    expect(baratos.flatMap((x) => x.platos).every((p) => p.precioBs <= 30)).toBe(true);
    expect(baratos.every((x) => x.aceptaRecoger)).toBe(true);
  });
});
