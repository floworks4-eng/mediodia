// Casos de uso puros sobre el estado de la demo. Cada operación recibe el
// estado actual y devuelve uno nuevo (o un error con un mensaje claro).

import { descontarPorciones } from "./inventario";
import { ALMUERZOS, precioPase, totalPedido } from "./precios";
import type {
  Credito,
  Dia,
  EstadoDemo,
  EstadoPedido,
  ItemPedido,
  LineaCarrito,
  MetodoPago,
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

export function disponible(p: Plato): boolean {
  return !p.agotado && p.porcionesDisp > 0;
}

function reemplazarRestaurante(estado: EstadoDemo, r: Restaurante): EstadoDemo {
  return { ...estado, restaurantes: estado.restaurantes.map((x) => (x.id === r.id ? r : x)) };
}

function reemplazarPedido(estado: EstadoDemo, pedido: Pedido): EstadoDemo {
  return { ...estado, pedidos: estado.pedidos.map((p) => (p.id === pedido.id ? pedido : p)) };
}

/** Código corto y legible para recoger el pedido: A-24, B-25… */
export function codigoPedido(secuencia: number): string {
  return `${String.fromCharCode(65 + (Math.floor(secuencia / 100) % 26))}-${String(secuencia % 100).padStart(2, "0")}`;
}

/** ¿Todavía se puede cambiar el plato de ese día? (antes de la HLP, RN2). */
export function antesDeHlp(estado: EstadoDemo, r: Restaurante, dia: Dia): boolean {
  if (dia > estado.reloj.dia) return true;
  if (dia < estado.reloj.dia) return false;
  return estado.reloj.hora < r.hlp;
}

// ---------- Pedido ----------

export interface NuevoPedido {
  usuarioId: string;
  clienteNombre: string;
  restauranteId: string;
  lineas: LineaCarrito[];
  modalidad: Modalidad;
  hora: string;
  pago: MetodoPago;
  idempotencyKey: string;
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
  if (!r.abierto) return error(`${r.nombre} no está recibiendo pedidos ahora`);
  const lineas = datos.lineas.filter((l) => l.cantidad > 0);
  if (lineas.length === 0) return error("Tu pedido está vacío");

  const items: ItemPedido[] = [];
  for (const l of lineas) {
    const plato = buscarPlato(r, l.platoId);
    if (!plato) return error("Uno de los platos ya no existe");
    if (l.cantidad > 10) return error("Máximo 10 porciones por plato");
    if (!disponible(plato) || plato.porcionesDisp < l.cantidad) {
      return error(`No hay porciones suficientes de ${plato.nombre}`);
    }
    items.push({ platoId: plato.id, cantidad: l.cantidad, precioBs: plato.precioBs });
  }
  if (datos.modalidad === "entrega" && !r.aceptaEntrega) return error("Este restaurante no hace entregas");
  if (datos.modalidad === "recoger" && !r.aceptaRecoger) return error("Este restaurante solo hace entregas");

  const subtotalBs = items.reduce((s, i) => totalPedido(i.precioBs, i.cantidad) + s, 0);
  const entregaBs = datos.modalidad === "entrega" ? r.costoEntregaBs : 0;
  const pedido: Pedido = {
    id: `ped-${estado.secuencia}-${datos.idempotencyKey.slice(0, 6)}`,
    codigo: codigoPedido(estado.secuencia),
    usuarioId: datos.usuarioId,
    clienteNombre: datos.clienteNombre,
    restauranteId: r.id,
    items,
    modalidad: datos.modalidad,
    hora: datos.hora,
    pago: datos.pago,
    subtotalBs,
    entregaBs,
    totalBs: subtotalBs + entregaBs,
    estado: "pendiente",
    creadoEn: estado.reloj.hora,
    idempotencyKey: datos.idempotencyKey,
  };
  return {
    ok: true,
    valor: {
      estado: { ...estado, secuencia: estado.secuencia + 1, pedidos: [pedido, ...estado.pedidos] },
      pedido,
    },
  };
}

/**
 * El restaurante acepta: se descuentan las porciones de TODOS los platos o de
 * ninguno (RN1, transacción "todo o nada"). Si alguno ya no alcanza, el pedido
 * queda rechazado por "Agotado".
 */
export function aceptarPedido(estado: EstadoDemo, pedidoId: string): { estado: EstadoDemo; error?: string } {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  if (!pedido || pedido.estado !== "pendiente") return { estado, error: "El pedido ya fue atendido" };
  const r = buscarRestaurante(estado, pedido.restauranteId)!;
  let platos = r.platos;
  for (const item of pedido.items) {
    const plato = platos.find((p) => p.id === item.platoId)!;
    const descuento = descontarPorciones(plato, item.cantidad);
    if (!descuento.ok) {
      return {
        estado: reemplazarPedido(estado, { ...pedido, estado: "rechazado", motivo: "Agotado" }),
        error: `${descuento.error}. El pedido ${pedido.codigo} se rechazó.`,
      };
    }
    platos = platos.map((p) => (p.id === plato.id ? descuento.valor : p));
  }
  const conPlatos = reemplazarRestaurante(estado, { ...r, platos });
  return { estado: reemplazarPedido(conPlatos, { ...pedido, estado: "confirmado" }) };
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

/** El cliente puede cancelar solo mientras el restaurante no lo aceptó. */
export function cancelarPedido(estado: EstadoDemo, pedidoId: string): Resultado<EstadoDemo> {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  if (!pedido) return error("Pedido no encontrado");
  if (pedido.estado !== "pendiente") return error("El restaurante ya está preparando tu pedido");
  return {
    ok: true,
    valor: reemplazarPedido(estado, { ...pedido, estado: "cancelado", motivo: "Cancelado por ti" }),
  };
}

const SIGUIENTE: Partial<Record<EstadoPedido, EstadoPedido>> = { confirmado: "listo", listo: "entregado" };

export function avanzarPedido(estado: EstadoDemo, pedidoId: string): EstadoDemo {
  const pedido = estado.pedidos.find((p) => p.id === pedidoId);
  const siguiente = pedido && SIGUIENTE[pedido.estado];
  if (!pedido || !siguiente) return estado;
  return reemplazarPedido(estado, { ...pedido, estado: siguiente });
}

// ---------- Carta del restaurante ----------

export function actualizarPlato(
  estado: EstadoDemo,
  restauranteId: string,
  platoId: string,
  cambios: Partial<Pick<Plato, "precioBs" | "porcionesTotal" | "agotado" | "nombre">>,
): EstadoDemo {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return estado;
  const platos = r.platos.map((p) => {
    if (p.id !== platoId) return p;
    const vendidas = p.porcionesTotal - p.porcionesDisp;
    const total =
      cambios.porcionesTotal === undefined
        ? p.porcionesTotal
        : Math.max(vendidas, Math.min(500, cambios.porcionesTotal));
    const disp = total - vendidas;
    return {
      ...p,
      ...cambios,
      precioBs: cambios.precioBs === undefined ? p.precioBs : Math.max(1, Math.round(cambios.precioBs)),
      porcionesTotal: total,
      porcionesDisp: disp,
      // Si se quedó sin porciones se marca agotado; si vuelve a tener, se reabre.
      agotado: cambios.agotado ?? (disp === 0 ? true : p.porcionesDisp === 0 ? false : p.agotado),
    };
  });
  return reemplazarRestaurante(estado, { ...r, platos });
}

export function agregarPlato(
  estado: EstadoDemo,
  restauranteId: string,
  datos: { nombre: string; precioBs: number; porciones: number; seccion: Plato["seccion"] },
): Resultado<EstadoDemo> {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return error("Restaurante no encontrado");
  const nombre = datos.nombre.trim();
  if (nombre.length < 3) return error("Escribe un nombre de al menos 3 letras");
  if (!(datos.precioBs > 0)) return error("El precio debe ser mayor a 0");
  if (!(datos.porciones > 0)) return error("Indica cuántas porciones preparas");
  const plato: Plato = {
    id: `p-${r.id}-${r.platos.length + 1}`,
    nombre,
    descripcion: "Nuevo en la carta.",
    seccion: datos.seccion,
    precioBs: Math.round(datos.precioBs),
    porcionesTotal: Math.round(datos.porciones),
    porcionesDisp: Math.round(datos.porciones),
    agotado: false,
    colores: r.platos[0]?.colores ?? ["#f2c14e", "#e07a3f", "#7fb069"],
  };
  return { ok: true, valor: reemplazarRestaurante(estado, { ...r, platos: [...r.platos, plato] }) };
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
  clienteNombre: string;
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
    // Los días que ya pasaron en la semana de demo no quedan disponibles.
    estado: dia < estado.reloj.dia ? "saltado" : "reservado",
  }));
  const pase: Pase = {
    id: `pase-${estado.pases.length + 1}-${r.id}`,
    usuarioId: datos.usuarioId,
    clienteNombre: datos.clienteNombre,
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

// ---------- Producción ----------

export interface LineaProduccion {
  plato: Plato;
  sueltos: number;
  pases: number;
  total: number;
}

export const ESTADOS_QUE_COCINAN: EstadoPedido[] = ["confirmado", "listo", "entregado"];

/** "Cocinar hoy": porciones de pedidos aceptados + créditos de pases del día (RF-25). */
export function produccion(estado: EstadoDemo, restauranteId: string, dia: Dia): LineaProduccion[] {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return [];
  return r.platos.map((plato) => {
    const sueltos = estado.pedidos
      .filter((p) => p.restauranteId === r.id && ESTADOS_QUE_COCINAN.includes(p.estado))
      .flatMap((p) => p.items)
      .filter((i) => i.platoId === plato.id)
      .reduce((s, i) => s + i.cantidad, 0);
    const pases = estado.pases
      .filter((p) => p.restauranteId === r.id)
      .flatMap((p) => p.creditos)
      .filter(
        (c) => c.dia === dia && c.estado !== "saltado" && (c.platoId ?? r.platoDefectoId) === plato.id,
      ).length;
    return { plato, sueltos, pases, total: sueltos + pases };
  });
}
