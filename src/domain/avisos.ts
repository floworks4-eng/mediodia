// Avisos para el cliente (RF-10) e historial de gasto (RF-11), a partir de sus pedidos y pases.

import { ESTADOS_QUE_COCINAN } from "./operaciones";
import type { EstadoDemo, EstadoPedido, Pedido } from "./tipos";

const TEXTO: Partial<Record<EstadoPedido, string>> = {
  confirmado: "El restaurante aceptó tu pedido",
  listo: "Tu pedido está listo",
  rechazado: "El restaurante rechazó tu pedido",
  vencido: "Tu pedido venció sin respuesta",
};

export interface Aviso {
  /** Cambia cuando cambia el estado, así cada novedad se marca leída por separado. */
  id: string;
  pedido: Pedido;
  texto: string;
}

export function avisosDe(estado: EstadoDemo, usuarioId: string): Aviso[] {
  return estado.pedidos
    .filter((p) => p.usuarioId === usuarioId && TEXTO[p.estado])
    .map((p) => ({ id: `${p.id}:${p.estado}`, pedido: p, texto: TEXTO[p.estado]! }));
}

/** Lo comprometido: pedidos aceptados en adelante y pases contratados. */
export function gastoDe(estado: EstadoDemo, usuarioId: string) {
  const pedidos = estado.pedidos.filter(
    (p) => p.usuarioId === usuarioId && ESTADOS_QUE_COCINAN.includes(p.estado),
  );
  const pases = estado.pases.filter((p) => p.usuarioId === usuarioId && p.estado !== "suspendido");
  const total = pedidos.reduce((s, p) => s + p.totalBs, 0) + pases.reduce((s, p) => s + p.precioPactadoBs, 0);
  return { pedidos: pedidos.length, pases: pases.length, totalBs: Math.round(total * 100) / 100 };
}
