import { describe, expect, it } from "vitest";
import { ejecutar, type Accion, type Actor } from "@/domain/acciones";
import { cambiar, leer } from "@/server/datos";
import { basePrueba } from "../apoyo/basePrueba";

const ana: Actor = { rol: "oficinista", id: "u-ana" };
const diego: Actor = { rol: "oficinista", id: "u-diego" };
const casa: Actor = { rol: "restaurante", id: "casa-illimani" };

const pedir = (key: string): Accion => ({
  tipo: "pedir",
  restauranteId: "casa-illimani",
  lineas: [{ platoId: "casa-illimani-p1", cantidad: 1 }],
  modalidad: "recoger",
  hora: "12:30",
  pago: "qr",
  idempotencyKey: key,
});

describe("base de datos", () => {
  it("T12 guarda la carta al avanzar el reloj y la recupera por restaurante", async () => {
    const { db, rpc } = await basePrueba();
    try {
      const inicial = (await leer(rpc))!.estado;
      const plato = inicial.restaurantes.find((r) => r.id === casa.id)!.platos[0];
      const creado = await cambiar(rpc, (e) => ejecutar(e, ana, pedir("lunes-t12")));
      await cambiar(rpc, (e) => ejecutar(e, casa, { tipo: "aceptar", pedidoId: creado!.pedidoId! }));
      await db.exec("update config_demo set dia = 1 where id = 1");
      await cambiar(rpc, (e) => ejecutar(e, casa, {
        tipo: "editarPlato", platoId: plato.id, cambios: { precioBs: 99 },
      }));
      const efecto = await cambiar(rpc, (e) => ejecutar(e, casa, { tipo: "reutilizarMenu" }));
      expect(efecto?.error).toBeUndefined();
      const final = (await leer(rpc))!.estado;
      expect(final.restaurantes.find((r) => r.id === casa.id)!.platos[0]).toEqual({
        ...plato, porcionesDisp: plato.porcionesTotal,
      });
      await db.exec("update config_demo set dia = 0 where id = 1");
      const vuelta = (await leer(rpc))!.estado;
      expect(vuelta.restaurantes.find((r) => r.id === casa.id)!.platos[0].porcionesDisp).toBe(plato.porcionesTotal - 1);
    } finally {
      await db.close();
    }
  }, 20000);

  it("sin restaurantes cargados no hay nada que servir", async () => {
    const { rpc } = await basePrueba({ conCarta: false });
    expect(await leer(rpc)).toBeNull();
  });

  it("guarda pedidos, pases, créditos y pagos, y los lee igual", async () => {
    const { rpc } = await basePrueba();
    const hacer = (actor: Actor, accion: Accion) => cambiar(rpc, (e) => ejecutar(e, actor, accion));
    const creado = await hacer(ana, pedir("a1"));
    await hacer(casa, { tipo: "aceptar", pedidoId: creado!.pedidoId! });
    await hacer(diego, { tipo: "contratar", restauranteId: "casa-illimani", pase: "mensual", cuotas: 4 });
    await hacer(casa, {
      tipo: "nuevoPlato",
      nombre: "Charquekan",
      precioBs: 35,
      porciones: 8,
      seccion: "Segundos",
    });
    await hacer(casa, { tipo: "configurar", ajustes: { cupoPasesDia: 7, hlp: "10:00" } });

    const { estado } = (await leer(rpc))!;
    expect(estado.pedidos).toMatchObject([{ estado: "confirmado", usuarioId: "u-ana", hora: "12:30" }]);
    expect(estado.pedidos[0].items).toHaveLength(1);
    expect(estado.pases[0]).toMatchObject({ usuarioId: "u-diego", cuotas: 4, estado: "activo" });
    expect(estado.pases[0].creditos.map((c) => c.dia)).toEqual([0, 1, 2, 3, 4]);
    expect(estado.pagos).toHaveLength(5);
    const r = estado.restaurantes[0];
    expect(r).toMatchObject({ cupoPasesDia: 7, hlp: "10:00" });
    expect(r.platos.at(-1)).toMatchObject({ nombre: "Charquekan", porcionesDisp: 8 });
  });

  it("guarda la reprogramación y la comisión de las entregas", async () => {
    const { rpc } = await basePrueba();
    const hacer = (actor: Actor, accion: Accion) => cambiar(rpc, (e) => ejecutar(e, actor, accion));
    await hacer(ana, { tipo: "contratar", restauranteId: "casa-illimani", pase: "semanal", cuotas: 1 });
    const paseId = (await leer(rpc))!.estado.pases[0].id;
    await hacer(ana, { tipo: "saltar", paseId, dia: 2 });
    await hacer(ana, { tipo: "reprogramar", paseId, dia: 2, destino: 3 });
    await hacer(casa, { tipo: "entregarPase", paseId });
    const { estado } = (await leer(rpc))!;
    expect(estado.pases[0].creditos[2]).toMatchObject({ estado: "saltado", movidoA: 3 });
    expect(estado.comisiones).toMatchObject([{ paseId, tasa: 0.08 }]);
  });

  it("no guarda sobre datos que cambiaron mientras tanto", async () => {
    const { rpc } = await basePrueba();
    const viejo = (await leer(rpc))!;
    await cambiar(rpc, (e) => ejecutar(e, ana, pedir("a1")));
    const { aFilas } = await import("@/server/filas");
    await expect(
      rpc("guardar_estado", { p_version: viejo.version, p: aFilas(viejo.estado) }),
    ).rejects.toThrow("conflicto de version");
  });

  it("CA-04: dos aceptaciones a la vez por la última porción dejan una sola", async () => {
    const { db, rpc } = await basePrueba();
    await db.exec("update plato set porciones_disp = 1 where id = 'casa-illimani-p1'");
    const hacer = (actor: Actor, accion: Accion) => cambiar(rpc, (e) => ejecutar(e, actor, accion));
    const uno = await hacer(ana, pedir("a1"));
    const dos = await hacer(diego, pedir("d1"));
    await Promise.all([
      hacer(casa, { tipo: "aceptar", pedidoId: uno!.pedidoId! }),
      hacer(casa, { tipo: "aceptar", pedidoId: dos!.pedidoId! }),
    ]);
    const { estado } = (await leer(rpc))!;
    expect(estado.pedidos.map((p) => p.estado).sort()).toEqual(["confirmado", "rechazado"]);
    expect(estado.restaurantes[0].platos[0].porcionesDisp).toBe(0);
  });

  it("los visitantes no pueden leer ni escribir con las funciones", async () => {
    const { db } = await basePrueba({ conCarta: false });
    await db.exec("set role anon");
    await expect(db.query("select leer_estado()")).rejects.toThrow("permission denied");
    await expect(db.query("select guardar_estado(0, '{}')")).rejects.toThrow("permission denied");
  });

  it("el servidor (clave secreta) sí puede", async () => {
    const { db, rpc } = await basePrueba();
    await db.exec("set role service_role");
    const r = await cambiar(rpc, (e) => ejecutar(e, ana, pedir("a1")));
    expect(r!.error).toBeUndefined();
  });
});
