import { expect, it } from "vitest";
import { semilla } from "@/data/semilla";
import { cierreCsv, metricas } from "@/domain/metricas";
import { actualizarPlato, contratarPase, entregarPase } from "@/domain/operaciones";

it("agrupa las comisiones por fecha de entrega y excluye las de otro restaurante", () => {
  const e = semilla();
  e.reloj.dia = 1;
  const p = e.pedidos[0];
  const otro = e.pedidos.find((x) => x.restauranteId !== p.restauranteId)!;
  e.pedidos = [{ ...p, creadoDia: 0, estado: "entregado" }, otro];
  e.comisiones = [
    { id: "hoy", pedidoId: p.id, dia: 1, tasa: 0.1, baseBs: 30, montoBs: 3 },
    { id: "otro", pedidoId: otro.id, dia: 1, tasa: 0.1, baseBs: 40, montoBs: 4 },
  ];
  const m = metricas(e, p.restauranteId)!;
  expect(m.ventasBs).toBe(0);
  expect(m.comisionesHoy).toEqual({ pedidos: 3, semanal: 0, mensual: 0, total: 3 });
});

it("el cierre y el CSV incluyen solo ventas del restaurante del día seleccionado", () => {
  const e = semilla();
  const p = e.pedidos[0];
  e.reloj.dia = 1;
  e.pedidos = [
    { ...p, id: "a", codigo: "AYER", creadoDia: 0, estado: "entregado", totalBs: 30 },
    { ...p, id: "b", codigo: "HOY", creadoDia: 1, estado: "confirmado", totalBs: 35 },
  ];
  const m = metricas(e, p.restauranteId)!;
  expect(m.ventasBs).toBe(35);
  expect(m.comisionBs).toBe(3.5);
  expect(m.netoBs).toBe(31.5);
  const csv = cierreCsv(e, p.restauranteId);
  expect(csv).toContain("HOY");
  expect(csv).not.toContain("AYER");
});

it("CA-16 registra una sola comisión de Bs 1,53 por la entrega mensual y la separa por día y local", () => {
  const e = semilla();
  e.pases = [];
  e.comisiones = [];
  const [r, otro] = e.restaurantes;
  const inicial = actualizarPlato(e, r.id, r.platoDefectoId, { precioBs: 30 });
  const alta = contratarPase(inicial, {
    tipo: "mensual",
    cuotas: 1,
    usuarioId: e.usuarioId,
    clienteNombre: "Prueba",
    restauranteId: r.id,
    ahora: "08:00",
  });
  if (!alta.ok) throw new Error(alta.error);
  const { estado, pase } = alta.valor;
  const entrega = entregarPase(estado, pase.id);
  if (!entrega.ok) throw new Error(entrega.error);
  const hoy = entrega.valor;
  expect(hoy.comisiones).toMatchObject([{ baseBs: 25.5, tasa: 0.06, montoBs: 1.53 }]);
  expect(entregarPase(hoy, pase.id).ok).toBe(false);
  expect(metricas(hoy, r.id)?.comisionesHoy).toEqual({ pedidos: 0, semanal: 0, mensual: 1.53, total: 1.53 });
  expect(metricas(hoy, otro.id)?.comisionesHoy.total).toBe(0);
  hoy.reloj.dia = 1;
  expect(metricas(hoy, r.id)?.comisionesHoy.total).toBe(0);
});
