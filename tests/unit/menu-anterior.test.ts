import { describe, expect, it } from "vitest";
import { metricas } from "@/domain/metricas";
import { semilla } from "@/data/semilla";
import { ejecutar } from "@/domain/acciones";
import { actualizarPlato, cambiarDia, reutilizarMenu } from "@/domain/operaciones";
import { validarAccion } from "@/server/validacion";

describe("T12 · carta de ayer", () => {
  it("exige días consecutivos y conserva la copia al cambiar solo la hora", () => {
    const e = semilla();
    const id = e.restaurantes[0].id;
    expect(reutilizarMenu(e, id).ok).toBe(false);
    const martes = cambiarDia(e, 1);
    expect(cambiarDia(martes, 1)).toBe(martes);
    expect(reutilizarMenu(cambiarDia(martes, 0), id).ok).toBe(false);
    expect(reutilizarMenu(cambiarDia(martes, 3), id).ok).toBe(false);
  });

  it("abre el martes sin arrastrar las ventas ni el agotado del lunes", () => {
    const lunes = semilla();
    const r = lunes.restaurantes[0];
    const p = r.platos[0];
    const ventas = metricas(lunes, r.id)!;
    expect(ventas.ventasBs).toBeGreaterThan(0);
    const martes = cambiarDia(actualizarPlato(lunes, r.id, p.id, { agotado: true }), 1);
    const hoy = metricas(martes, r.id)!;
    expect(hoy.ventasBs).toBe(0);
    expect(hoy.porcionesVendidas).toBe(0);
    expect(hoy.semana.at(-2)).toEqual({ dia: "Lun", ventasBs: ventas.ventasBs, pedidos: ventas.pedidos });
    expect(martes.restaurantes[0].platos[0]).toMatchObject({ agotado: false, porcionesDisp: p.porcionesTotal });
    expect(cambiarDia(martes, 0).restaurantes[0].platos[0].porcionesDisp).toBe(p.porcionesDisp);
  });

  it("resta solo las porciones aceptadas hoy, incluso al aplicar la carta dos veces", () => {
    const e = cambiarDia(semilla(), 1);
    const r = e.restaurantes[0];
    const p = r.platos[0];
    const actor = { rol: "restaurante", id: r.id } as const;
    const pedido = ejecutar(e, { rol: "oficinista", id: e.usuarioId }, {
      tipo: "pedir", restauranteId: r.id, lineas: [{ platoId: p.id, cantidad: 2 }],
      modalidad: "recoger", hora: "12:45", pago: "qr", idempotencyKey: "martes-2",
    });
    expect(pedido.error).toBeUndefined();
    const aceptado = ejecutar(pedido.estado, actor, { tipo: "aceptar", pedidoId: pedido.pedidoId! });
    expect(aceptado.error).toBeUndefined();
    const cambio = actualizarPlato(aceptado.estado, r.id, p.id, { porcionesTotal: 45, precioBs: 88 });
    const aplicar = { tipo: "reutilizarMenu" } as const;
    const final = ejecutar(ejecutar(cambio, actor, aplicar).estado, actor, aplicar).estado;
    expect(final.restaurantes[0].platos[0]).toEqual({ ...p, porcionesDisp: p.porcionesTotal - 2 });
    expect(metricas(final, r.id)!.topPlatos[0].cantidad).toBe(2);
    expect(actualizarPlato(final, r.id, p.id, { porcionesTotal: 1 }).restaurantes[0].platos[0].porcionesTotal).toBe(2);
  });

  it("conserva las ventas, los platos nuevos y los demás restaurantes", () => {
    const e = cambiarDia(semilla(), 1);
    const r = e.restaurantes[0];
    const p = r.platos[0];
    const actor = { rol: "restaurante", id: r.id } as const;
    const hoy = ejecutar(e, actor, {
      tipo: "nuevoPlato", nombre: "Sopa nueva", seccion: "Sopas", precioBs: 12, porciones: 6,
    }).estado;
    const cambiado = actualizarPlato(hoy, r.id, p.id, { precioBs: 99, porcionesTotal: 100, agotado: true });
    const accion = { tipo: "reutilizarMenu" } as const;
    expect(validarAccion(accion)).toEqual(accion);
    expect(ejecutar(cambiado, { rol: "oficinista", id: "u-ana" }, accion).error).toBeTruthy();
    const resultado = ejecutar(cambiado, actor, accion);
    expect(resultado.error).toBeUndefined();
    const carta = resultado.estado.restaurantes[0];
    expect(carta.platos.find((x) => x.id === p.id)).toEqual({ ...p, agotado: true });
    expect(carta.platos.some((x) => x.nombre === "Sopa nueva")).toBe(true);
    expect(resultado.estado.restaurantes.slice(1)).toEqual(e.restaurantes.slice(1));
    expect(ejecutar(resultado.estado, actor, accion).estado).toEqual(resultado.estado);
  });
});
