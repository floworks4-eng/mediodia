import { describe, expect, it } from "vitest";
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
