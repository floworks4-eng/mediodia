// Casos de uso puros sobre el estado de la demo. Cada operación recibe el
// estado actual y devuelve uno nuevo (o un error con un mensaje claro).

import { descontarPorciones } from "./inventario";
import { ALMUERZOS, comision, precioPase, totalPedido } from "./precios";
import type {
  Credito,
  Dia,
  EstadoDemo,
  EstadoPedido,
  Modalidad,
  Pase,
  Pedido,
  Plato,
  Restaurante,
  Resultado,
  TipoPase,
} from "./tipos";

const error = (mensaje: string): { ok: false; error: string } => ({ ok: false, error: mensaje });

export function buscarRestaurante(estado: EstadoDemo, id: string): Restaurante | undefined {
  return estado.restaurantes.find((r) => r.id === id);
}

export function buscarPlato(r: Restaurante, platoId: string): Plato | undefined {
  return r.platos.find((p) => p.id === platoId);
}

function reemplazarPlato(estado: EstadoDemo, restauranteId: string, plato: Plato): EstadoDemo {
  return {
    ...estado,
    restaurantes: estado.restaurantes.map((r) =>
      r.id !== restauranteId ? r : { ...r, platos: r.platos.map((p) => (p.id === plato.id ? plato : p)) },
    ),
  };
}

function reemplazarPedido(estado: EstadoDemo, pedido: Pedido): EstadoDemo {
  return { ...estado, pedidos: estado.pedidos.map((p) => (p.id === pedido.id ? pedido : p)) };
}

/** ¿Todavía se puede cambiar el plato de ese día? (antes de la HLP, RN2). */
export function antesDeHlp(estado: EstadoDemo, r: Restaurante, dia: Dia): boolean {
  if (dia > estado.reloj.dia) return true;
  if (dia < estado.reloj.dia) return false;
  return estado.reloj.hora < r.hlp;
}

// ---------- Pedido del día ----------

export interface NuevoPedido {
  usuarioId: string;
  restauranteId: string;
  platoId: string;
  cantidad: number;
  modalidad: Modalidad;
  idempotencyKey: string;
  ahora: string;
}

export function crearPedido(
  estado: EstadoDemo,
  datos: NuevoPedido,
): Resultado<{ estado: EstadoDemo; pedido: Pedido }> {
  // Idempotencia (RN8): el mismo intento no crea dos pedidos.
  const repetido = estado.pedidos.find((p) => p.idempotencyKey === datos.idempotencyKey);
  if (repetido) return { ok: true, valor: { estado, pedido: repetido } };

  const r = buscarRestaurante(estado, datos.restauranteId);
  if (!r) return error("Restaurante no encontrado");
  const plato = buscarPlato(r, datos.platoId);
  if (!plato) return error("Plato no encontrado");
  if (datos.cantidad < 1 || datos.cantidad > 5) return error("Puedes pedir de 1 a 5 porciones");
  if (plato.agotado || plato.porcionesDisp < datos.cantidad) {
    return error(`No hay porciones suficientes de ${plato.nombre}`);
  }
  if (datos.modalidad === "entrega" && !r.aceptaEntrega) return error("Este restaurante no hace entregas");
  if (datos.modalidad === "recoger" && !r.aceptaRecoger) return error("Este restaurante solo hace entregas");

  const pedido: Pedido = {
    id: `ped-${estado.pedidos.length + 1}-${datos.idempotencyKey.slice(0, 6)}`,
    usuarioId: datos.usuarioId,
    restauranteId: r.id,
    platoId: plato.id,
    cantidad: datos.cantidad,
    modalidad: datos.modalidad,
    totalBs: totalPedido(
      plato.precioBs,
      datos.cantidad,
      datos.modalidad === "entrega" ? r.costoEntregaBs : 0,
    ),
    estado: "pendiente",
    creadoEn: datos.ahora,
    idempotencyKey: datos.idempotencyKey,
  };
  return { ok: true, valor: { estado: { ...estado, pedidos: [pedido, ...estado.pedidos] }, pedido } };
}

/**
 * El restaurante acepta: se descuentan porciones de forma atómica (RN1).
 * Si ya no alcanzan, el pedido queda rechazado por "Agotado" y se informa el error.
 */
export function aceptarPedido(estado: EstadoDemo, pedidoId: string): { estado: EstadoDemo; error?: string } {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  if (!pedido || pedido.estado !== "pendiente") return { estado, error: "El pedido ya fue atendido" };
  const r = buscarRestaurante(estado, pedido.restauranteId)!;
  const plato = buscarPlato(r, pedido.platoId)!;
  const descuento = descontarPorciones(plato, pedido.cantidad);
  if (!descuento.ok) {
    return {
      estado: reemplazarPedido(estado, { ...pedido, estado: "rechazado", motivo: "Agotado" }),
      error: `${descuento.error}. El pedido se rechazó.`,
    };
  }
  return {
    estado: reemplazarPedido(reemplazarPlato(estado, r.id, descuento.valor), {
      ...pedido,
      estado: "confirmado",
    }),
  };
}

export function rechazarPedido(
  estado: EstadoDemo,
  pedidoId: string,
  motivo = "Rechazado por el restaurante",
): EstadoDemo {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  if (!pedido || pedido.estado !== "pendiente") return estado;
  return reemplazarPedido(estado, { ...pedido, estado: "rechazado", motivo });
}

const SIGUIENTE: Partial<Record<EstadoPedido, EstadoPedido>> = { confirmado: "listo", listo: "entregado" };

export function avanzarPedido(estado: EstadoDemo, pedidoId: string): EstadoDemo {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  const siguiente = pedido && SIGUIENTE[pedido.estado];
  if (!pedido || !siguiente) return estado;
  return reemplazarPedido(estado, { ...pedido, estado: siguiente });
}

// ---------- Pases ----------

export function paseActivo(estado: EstadoDemo, usuarioId: string, restauranteId: string): Pase | undefined {
  return estado.pases.find((p) => p.usuarioId === usuarioId && p.restauranteId === restauranteId);
}

export function pasesDelDia(estado: EstadoDemo, restauranteId: string, dia: Dia): number {
  return estado.pases.filter(
    (p) =>
      p.restauranteId === restauranteId && p.creditos.some((c) => c.dia === dia && c.estado !== "saltado"),
  ).length;
}

export interface NuevoPase {
  usuarioId: string;
  restauranteId: string;
  tipo: TipoPase;
  ahora: string;
}

/** Contrata un pase: precio fijado (RN0), uno por restaurante (RN7), respeta el cupo diario (RN10). */
export function contratarPase(
  estado: EstadoDemo,
  datos: NuevoPase,
): Resultado<{ estado: EstadoDemo; pase: Pase }> {
  const r = buscarRestaurante(estado, datos.restauranteId);
  if (!r) return error("Restaurante no encontrado");
  if (paseActivo(estado, datos.usuarioId, r.id)) return error("Ya tienes un pase activo en este restaurante");
  const sinCupo = ([0, 1, 2, 3, 4] as Dia[]).some((d) => pasesDelDia(estado, r.id, d) >= r.cupoPasesDia);
  if (sinCupo) return error("El restaurante no tiene cupo de pases esta semana");

  const precioBase = buscarPlato(r, r.platoDefectoId)?.precioBs ?? r.platos[0].precioBs;
  const creditos: Credito[] = ([0, 1, 2, 3, 4] as Dia[]).map((dia) => ({
    dia,
    platoId: null,
    // Los días que ya pasaron en la semana de demo no se cobran como disponibles.
    estado: dia < estado.reloj.dia ? "saltado" : "reservado",
  }));
  const pase: Pase = {
    id: `pase-${estado.pases.length + 1}-${r.id}`,
    usuarioId: datos.usuarioId,
    restauranteId: r.id,
    tipo: datos.tipo,
    precioPactadoBs: precioPase(precioBase, datos.tipo),
    almuerzos: ALMUERZOS[datos.tipo],
    creditos,
    creadoEn: datos.ahora,
  };
  return { ok: true, valor: { estado: { ...estado, pases: [...estado.pases, pase] }, pase } };
}

function actualizarCredito(
  estado: EstadoDemo,
  paseId: string,
  dia: Dia,
  cambio: (c: Credito) => Credito,
): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (!pase) return error("Pase no encontrado");
  const r = buscarRestaurante(estado, pase.restauranteId)!;
  const credito = pase.creditos.find((c) => c.dia === dia);
  if (!credito || credito.estado === "saltado" || credito.estado === "consumido") {
    return error("Ese día ya no se puede cambiar");
  }
  if (!antesDeHlp(estado, r, dia))
    return error(`Pasó la hora límite (${r.hlp}); se servirá el plato por defecto`);
  const nuevo: Pase = { ...pase, creditos: pase.creditos.map((c) => (c.dia === dia ? cambio(c) : c)) };
  return { ok: true, valor: { ...estado, pases: estado.pases.map((p) => (p.id === paseId ? nuevo : p)) } };
}

export function elegirPlato(
  estado: EstadoDemo,
  paseId: string,
  dia: Dia,
  platoId: string,
): Resultado<EstadoDemo> {
  return actualizarCredito(estado, paseId, dia, (c) => ({ ...c, platoId, estado: "elegido" }));
}

/** Saltar un día: el crédito caduca (decisión P2 de la especificación). */
export function saltarDia(estado: EstadoDemo, paseId: string, dia: Dia): Resultado<EstadoDemo> {
  return actualizarCredito(estado, paseId, dia, (c) => ({ ...c, estado: "saltado" }));
}

// ---------- Producción y números del restaurante ----------

export interface LineaProduccion {
  plato: Plato;
  sueltos: number;
  pases: number;
  total: number;
}

const ESTADOS_QUE_COCINAN: EstadoPedido[] = ["confirmado", "listo", "entregado"];

/** "Cocinar hoy": pedidos confirmados + créditos de pases del día (RF-25). */
export function produccion(estado: EstadoDemo, restauranteId: string, dia: Dia): LineaProduccion[] {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return [];
  return r.platos.map((plato) => {
    const sueltos = estado.pedidos
      .filter(
        (p) => p.restauranteId === r.id && p.platoId === plato.id && ESTADOS_QUE_COCINAN.includes(p.estado),
      )
      .reduce((s, p) => s + p.cantidad, 0);
    const pases = estado.pases
      .filter((p) => p.restauranteId === r.id)
      .flatMap((p) => p.creditos)
      .filter(
        (c) => c.dia === dia && c.estado !== "saltado" && (c.platoId ?? r.platoDefectoId) === plato.id,
      ).length;
    return { plato, sueltos, pases, total: sueltos + pases };
  });
}

export function ingresosDelDia(estado: EstadoDemo, restauranteId: string) {
  const entregados = estado.pedidos.filter(
    (p) => p.restauranteId === restauranteId && p.estado === "entregado",
  );
  const ventas = entregados.reduce((s, p) => s + p.totalBs, 0);
  return { ventas, comision: comision(ventas, "suelto"), pedidos: entregados.length };
}
