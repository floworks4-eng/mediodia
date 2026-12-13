// Pedidos simulados para que el panel del restaurante tenga movimiento en la demo.

import { generador } from "@/lib/aleatorio";
import { crearPedido, disponible } from "./operaciones";
import type { EstadoDemo, MetodoPago, Modalidad, Pedido, Resultado } from "./tipos";

export const CLIENTES_FICTICIOS = [
  "Carla Mendoza",
  "Jorge Aliaga",
  "Valeria Torrez",
  "Rodrigo Paz",
  "Mariela Condori",
  "Andrés Quiroga",
  "Paola Gutiérrez",
  "Luis Ticona",
  "Daniela Rivero",
  "Fernando Apaza",
  "Gabriela Soliz",
  "Miguel Choque",
];

/** Crea un pedido pendiente de un cliente ficticio con 1 o 2 platos disponibles. */
export function pedidoEntrante(
  estado: EstadoDemo,
  restauranteId: string,
): Resultado<{ estado: EstadoDemo; pedido: Pedido }> {
  const r = estado.restaurantes.find((x) => x.id === restauranteId);
  if (!r) return { ok: false, error: "Restaurante no encontrado" };
  const rnd = generador(estado.secuencia * 7919 + estado.pedidos.length);
  const opciones = r.platos.filter((p) => disponible(p) && p.seccion !== "Bebidas");
  if (opciones.length === 0) return { ok: false, error: "No queda ningún plato disponible" };
  const lineas = [{ platoId: rnd.elegir(opciones).id, cantidad: rnd.entero(1, 2) }];
  const bebidas = r.platos.filter((p) => disponible(p) && p.seccion === "Bebidas");
  if (bebidas.length && rnd.siguiente() > 0.5) lineas.push({ platoId: rnd.elegir(bebidas).id, cantidad: 1 });
  const modalidad: Modalidad = r.aceptaEntrega && rnd.siguiente() > 0.6 ? "entrega" : "recoger";
  const pago: MetodoPago = rnd.siguiente() > 0.35 ? "qr" : "efectivo";
  const [h, m] = estado.reloj.hora.split(":").map(Number);
  const minutos = Math.round((h * 60 + m + rnd.entero(15, 40)) / 5) * 5;
  const hora = `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
  return crearPedido(estado, {
    usuarioId: "simulado",
    clienteNombre: rnd.elegir(CLIENTES_FICTICIOS),
    restauranteId: r.id,
    lineas: lineas.filter((l, i, arr) => arr.findIndex((x) => x.platoId === l.platoId) === i),
    modalidad,
    hora,
    pago,
    idempotencyKey: `sim-${estado.secuencia}-${r.id}`,
  });
}
