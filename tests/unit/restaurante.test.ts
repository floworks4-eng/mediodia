import { expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { actualizarPlato, contratarPase, produccion } from "@/domain/operaciones";
import { comision, precioPase } from "@/domain/precios";

it("CA-11 separa pedidos por día y atribuye los antiguos sin fecha al día del reloj", () => {
  const e = semilla();
  e.reloj.dia = 1;
  e.pases = [];
  const modelo = e.pedidos[0];
  const item = modelo.items[0];
  e.pedidos = ([0, 1, undefined] as const).map((creadoDia, i) => ({
    ...modelo,
    id: String(i),
    estado: "confirmado",
    creadoDia,
    items: [{ ...item, cantidad: i + 1 }],
  }));
  const total = (dia: 0 | 1 | 2) =>
    produccion(e, modelo.restauranteId, dia).find((l) => l.plato.id === item.platoId)?.total;
  expect([total(0), total(1), total(2)]).toEqual([1, 5, 0]);
});

it("CA-11 suma seis pedidos de una porción y doce créditos por plato", () => {
  let estado = semilla();
  const r = estado.restaurantes.find((r) => r.id === "casa-illimani")!;
  const modelo = estado.pedidos.find((p) => p.restauranteId === r.id)!;
  const plato = r.platos.find((p) => p.id !== r.platoDefectoId)!;
  estado.pases = [];
  estado.pedidos = Array.from({ length: 6 }, (_, i) => ({
    ...modelo,
    id: String(i),
    estado: "confirmado",
    items: [{ ...modelo.items[0], platoId: plato.id, cantidad: 1 }],
  }));
  for (let i = 0; i < 12; i++) {
    const alta = contratarPase(estado, {
      usuarioId: String(i),
      clienteNombre: "Prueba",
      restauranteId: r.id,
      tipo: "semanal",
      ahora: "09:00",
    });
    if (!alta.ok) throw new Error("No se pudo reservar el pase " + i);
    estado = alta.valor.estado;
  }
  const lineas = produccion(estado, r.id, estado.reloj.dia);
  expect(lineas.find((l) => l.plato.id === plato.id)?.total).toBe(6);
  expect(lineas.find((l) => l.plato.id === r.platoDefectoId)?.total).toBe(12);
  expect(lineas.reduce((s, l) => s + l.total, 0)).toBe(18);
});

it("CA-15 conserva el precio pactado aunque cambie la carta", () => {
  const e = semilla();
  const r = e.restaurantes[0];
  const inicial = actualizarPlato(e, r.id, r.platoDefectoId, { precioBs: 30 });
  const alta = contratarPase(inicial, {
    usuarioId: "prueba",
    clienteNombre: "Prueba",
    restauranteId: r.id,
    tipo: "mensual",
    ahora: "09:00",
  });
  if (!alta.ok) throw new Error("No se pudo contratar");
  const nuevo = actualizarPlato(alta.valor.estado, r.id, r.platoDefectoId, { precioBs: 35 });
  expect(nuevo.pases.find((p) => p.id === alta.valor.pase.id)?.precioPactadoBs).toBe(510);
  const plato = nuevo.restaurantes[0].platos.find((p) => p.id === r.platoDefectoId)!;
  expect(precioPase(plato.precioBs, "mensual")).toBe(595);
});

it("CA-16 calcula Bs 2,16 sobre un almuerzo semanal de Bs 27", () => {
  expect(comision(27, "semanal")).toBe(2.16);
});
