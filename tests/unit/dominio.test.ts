import { describe, expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { descontarPorciones } from "@/domain/inventario";
import { cierreCsv, metricas, variacion } from "@/domain/metricas";
import {
  aceptarPedido,
  actualizarPlato,
  agregarPlato,
  avanzarPedido,
  cancelarPedido,
  contratarPase,
  crearPedido,
  elegirPlato,
  produccion,
  saltarDia,
} from "@/domain/operaciones";
import { precioPase, precioPorAlmuerzo, totalPedido } from "@/domain/precios";
import { pedidoEntrante } from "@/domain/simulacion";
import {
  anioDeEquilibrio,
  COMISION_PROMEDIO,
  compararComisionMensual,
  proyectar,
  recibeRestaurante,
} from "@/domain/proyeccion";
import type { EstadoDemo, LineaCarrito } from "@/domain/tipos";
import { bs } from "@/lib/formato";

/** Estado limpio: sin los pedidos simulados de la mañana. */
function limpio(): EstadoDemo {
  const e = semilla();
  return {
    ...e,
    pedidos: [],
    restaurantes: e.restaurantes.map((r) => ({
      ...r,
      platos: r.platos.map((p) => ({ ...p, porcionesDisp: p.porcionesTotal, agotado: false })),
    })),
  };
}

function pedir(estado: EstadoDemo, lineas: LineaCarrito[], key: string, restauranteId = "olla-tere") {
  const r = crearPedido(estado, {
    usuarioId: "u-ana",
    clienteNombre: "Ana Quispe",
    restauranteId,
    lineas,
    modalidad: "recoger",
    hora: "12:30",
    pago: "qr",
    idempotencyKey: key,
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
  const plato = limpio().restaurantes[1].platos[2]; // Pique macho, 6 porciones

  it("descuenta cuando alcanza y marca agotado en cero", () => {
    const r = descontarPorciones(plato, 6);
    expect(r.ok && r.valor.porcionesDisp).toBe(0);
    expect(r.ok && r.valor.agotado).toBe(true);
  });
  it("rechaza si no alcanzan las porciones", () => {
    expect(descontarPorciones(plato, 7).ok).toBe(false);
  });
});

describe("pedido con carrito", () => {
  it("suma varios platos y la entrega", () => {
    const r = crearPedido(limpio(), {
      usuarioId: "u-ana",
      clienteNombre: "Ana Quispe",
      restauranteId: "casa-illimani",
      lineas: [
        { platoId: "casa-illimani-p1", cantidad: 2 },
        { platoId: "casa-illimani-p5", cantidad: 2 },
      ],
      modalidad: "entrega",
      hora: "12:30",
      pago: "qr",
      idempotencyKey: "k",
    });
    expect(r.ok && r.valor.pedido.totalBs).toBe(32 * 2 + 6 * 2 + 5);
    expect(r.ok && r.valor.pedido.codigo).toMatch(/^[A-Z]-\d{2}$/);
  });

  it("es idempotente: el mismo intento no crea dos pedidos (RN8)", () => {
    const a = pedir(limpio(), [{ platoId: "olla-tere-p1", cantidad: 1 }], "clave-1");
    const b = pedir(a.estado, [{ platoId: "olla-tere-p1", cantidad: 1 }], "clave-1");
    expect(b.estado.pedidos).toHaveLength(1);
    expect(b.pedido.id).toBe(a.pedido.id);
  });

  it("dos pedidos por las últimas porciones: solo uno se confirma (CA-04)", () => {
    let estado = limpio();
    estado = pedir(estado, [{ platoId: "olla-tere-p3", cantidad: 5 }], "k1").estado;
    estado = pedir(estado, [{ platoId: "olla-tere-p3", cantidad: 2 }], "k2").estado; // 7 pedidas, hay 6
    const [segundo, primero] = estado.pedidos;
    estado = aceptarPedido(estado, primero.id).estado;
    const r = aceptarPedido(estado, segundo.id);
    expect(r.error).toMatch(/Solo quedan 1/);
    expect(r.estado.pedidos.find((p) => p.id === segundo.id)?.estado).toBe("rechazado");
    expect(r.estado.restaurantes[1].platos[2].porcionesDisp).toBe(1);
  });

  it("aceptar es todo o nada: si un plato no alcanza, no se descuenta ninguno", () => {
    let estado = limpio();
    estado = pedir(estado, [{ platoId: "olla-tere-p3", cantidad: 6 }], "a").estado;
    estado = pedir(
      estado,
      [
        { platoId: "olla-tere-p1", cantidad: 3 },
        { platoId: "olla-tere-p3", cantidad: 1 },
      ],
      "b",
    ).estado;
    const [b, a] = estado.pedidos;
    estado = aceptarPedido(estado, a.id).estado;
    estado = aceptarPedido(estado, b.id).estado;
    expect(estado.restaurantes[1].platos[0].porcionesDisp).toBe(32); // la sajta no se tocó
  });

  it("el cliente solo cancela mientras está pendiente", () => {
    let estado = pedir(limpio(), [{ platoId: "olla-tere-p1", cantidad: 1 }], "k").estado;
    const id = estado.pedidos[0].id;
    expect(cancelarPedido(estado, id).ok).toBe(true);
    estado = aceptarPedido(estado, id).estado;
    expect(cancelarPedido(estado, id).ok).toBe(false);
  });

  it("avanza confirmado → listo → entregado", () => {
    let estado = pedir(limpio(), [{ platoId: "olla-tere-p1", cantidad: 1 }], "k").estado;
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
      clienteNombre: "Ana Quispe",
      restauranteId: "rincon-chuquiago",
      tipo: "semanal",
      ahora: "x",
    });
    if (!r.ok) throw new Error(r.error);
    return r.valor;
  };

  it("fija el precio con el plato por defecto y crea 5 créditos", () => {
    const { pase } = contratar(limpio());
    expect(pase.precioPactadoBs).toBe(precioPase(26, "semanal"));
    expect(pase.creditos).toHaveLength(5);
  });

  it("no permite dos pases en el mismo restaurante", () => {
    const { estado } = contratar(limpio());
    const r = contratarPase(estado, {
      usuarioId: "u-ana",
      clienteNombre: "Ana",
      restauranteId: "rincon-chuquiago",
      tipo: "mensual",
      ahora: "x",
    });
    expect(r.ok).toBe(false);
  });

  it("después de la hora límite no se puede cambiar el plato del día", () => {
    const { estado, pase } = contratar(limpio());
    const tarde = { ...estado, reloj: { dia: 0 as const, hora: "11:00" } };
    expect(elegirPlato(tarde, pase.id, 0, "rincon-chuquiago-p2").ok).toBe(false);
    expect(elegirPlato(tarde, pase.id, 1, "rincon-chuquiago-p2").ok).toBe(true);
  });

  it("producción suma pedidos aceptados y créditos; un día saltado no se cocina", () => {
    const { estado, pase } = contratar(limpio());
    let e = pedir(estado, [{ platoId: "rincon-chuquiago-p1", cantidad: 2 }], "k", "rincon-chuquiago").estado;
    e = aceptarPedido(e, e.pedidos[0].id).estado;
    const linea = produccion(e, "rincon-chuquiago", 0).find((l) => l.plato.id === "rincon-chuquiago-p1")!;
    expect(linea).toMatchObject({ sueltos: 2, pases: 1, total: 3 });
    const r = saltarDia(e, pase.id, 2);
    expect(r.ok && produccion(r.valor, "rincon-chuquiago", 2).reduce((s, l) => s + l.pases, 0)).toBe(0);
  });
});

describe("negocio: carta, simulación y métricas", () => {
  it("al subir porciones de un plato agotado, vuelve a estar disponible", () => {
    let e = limpio();
    e = actualizarPlato(e, "olla-tere", "olla-tere-p3", { porcionesTotal: 0 });
    expect(e.restaurantes[1].platos[2].agotado).toBe(true);
    e = actualizarPlato(e, "olla-tere", "olla-tere-p3", { porcionesTotal: 10 });
    expect(e.restaurantes[1].platos[2]).toMatchObject({ agotado: false, porcionesDisp: 10 });
  });

  it("valida un plato nuevo", () => {
    expect(
      agregarPlato(limpio(), "olla-tere", { nombre: "x", precioBs: 20, porciones: 5, seccion: "Segundos" })
        .ok,
    ).toBe(false);
    const r = agregarPlato(limpio(), "olla-tere", {
      nombre: "Charquekan",
      precioBs: 35,
      porciones: 10,
      seccion: "Segundos",
    });
    expect(r.ok && r.valor.restaurantes[1].platos.at(-1)?.nombre).toBe("Charquekan");
  });

  it("un pedido simulado entra como pendiente", () => {
    const r = pedidoEntrante(limpio(), "casa-illimani");
    expect(r.ok && r.valor.pedido.estado).toBe("pendiente");
  });

  it("los datos de demo nunca venden más porciones de las que hay", () => {
    for (const r of semilla().restaurantes) {
      for (const p of r.platos) expect(p.porcionesDisp).toBeGreaterThanOrEqual(0);
    }
  });

  it("las métricas cuadran con los pedidos aceptados", () => {
    const e = semilla();
    const m = metricas(e, "casa-illimani")!;
    const ventas = e.pedidos
      .filter(
        (p) => p.restauranteId === "casa-illimani" && ["confirmado", "listo", "entregado"].includes(p.estado),
      )
      .reduce((s, p) => s + p.totalBs, 0);
    expect(m.ventasBs).toBe(ventas);
    expect(m.netoBs).toBeCloseTo(ventas * 0.9, 2);
    expect(m.qrBs + m.efectivoBs).toBe(ventas);
    expect(cierreCsv(e, "casa-illimani").split("\n")).toHaveLength(m.pedidos + 1);
  });

  it("compara con la semana anterior a la misma hora", () => {
    // A las 13:00 ya pasó la mitad del horario de almuerzo: se espera la mitad de Bs 1000.
    expect(variacion(600, { dia: "Lun", ventasBs: 1000, pedidos: 30 }, "13:00")).toBe(20);
    expect(variacion(600, { dia: "Lun", ventasBs: 1000, pedidos: 30 }, "10:00")).toBeNull();
  });
});

describe("proyección de ingresos (supuestos del pitch)", () => {
  it("calcula la comisión promedio ponderada de la mezcla de compras", () => {
    expect(COMISION_PROMEDIO).toBeCloseTo(0.087, 3);
  });
  it("el equilibrio llega en 2028 con los supuestos actuales", () => {
    const anios = proyectar();
    expect(anios[0].resultadoBs).toBeLessThan(0);
    expect(anioDeEquilibrio(anios)).toBe(2028);
  });
  it("de un almuerzo de Bs 30 el restaurante recibe Bs 27 con mediodía y Bs 21 con una app al 30 %", () => {
    expect(recibeRestaurante(30, 0.1)).toBe(27);
    expect(recibeRestaurante(30, 0.3)).toBe(21);
  });
});

describe("calculadora del restaurante (valor del pitch)", () => {
  it("con 20 almuerzos al día: comisión de Bs 1.200 frente a Bs 1.800 y Bs 3.600", () => {
    expect(compararComisionMensual(20)).toMatchObject({
      ventasBs: 12000,
      mediodiaBs: 1200,
      appBajaBs: 1800,
      appAltaBs: 3600,
      ahorroFrenteBajaBs: 600,
      ahorroFrenteAltaBs: 2400,
    });
  });
});
