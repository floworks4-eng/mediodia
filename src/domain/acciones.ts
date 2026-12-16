// Todo cambio de datos pasa por aquí, tanto en el navegador como en el servidor:
// se comprueba quién pide el cambio y se aplica la regla correspondiente.

import * as op from "./operaciones";
import { pedidoEntrante } from "./simulacion";
import type { Dia, EstadoDemo, LineaCarrito, MetodoPago, Modalidad, Plato, TipoPase } from "./tipos";

export type Rol = "oficinista" | "restaurante";

export interface Actor {
  rol: Rol;
  /** Id del oficinista o del restaurante. */
  id: string;
}

export type Accion =
  | {
      tipo: "pedir";
      restauranteId: string;
      lineas: LineaCarrito[];
      modalidad: Modalidad;
      hora: string;
      pago: MetodoPago;
      idempotencyKey: string;
    }
  | { tipo: "cancelar"; pedidoId: string }
  | { tipo: "contratar"; restauranteId: string; pase: TipoPase; cuotas: 1 | 4 }
  | { tipo: "elegir"; paseId: string; dia: Dia; platoId: string }
  | { tipo: "saltar"; paseId: string; dia: Dia }
  | { tipo: "reprogramar"; paseId: string; dia: Dia; destino: Dia }
  | { tipo: "entregarPase"; paseId: string }
  | { tipo: "fallarPago"; paseId: string }
  | { tipo: "aceptar"; pedidoId: string }
  | { tipo: "rechazar"; pedidoId: string }
  | { tipo: "avanzar"; pedidoId: string }
  | { tipo: "simular" }
  | {
      tipo: "editarPlato";
      platoId: string;
      cambios: Partial<Pick<Plato, "precioBs" | "porcionesTotal" | "agotado">>;
    }
  | { tipo: "nuevoPlato"; nombre: string; precioBs: number; porciones: number; seccion: Plato["seccion"] }
  | { tipo: "reutilizarMenu" }
  | { tipo: "abrir"; abierto: boolean }
  | { tipo: "configurar"; ajustes: op.Ajustes };

export interface Efecto {
  estado: EstadoDemo;
  error?: string;
  /** Pedido creado, para abrir su seguimiento. */
  pedidoId?: string;
}

const DE_RESTAURANTE = new Set<Accion["tipo"]>([
  "aceptar",
  "rechazar",
  "avanzar",
  "simular",
  "entregarPase",
  "editarPlato",
  "nuevoPlato",
  "reutilizarMenu",
  "abrir",
  "configurar",
]);

const PROHIBIDO = "No autorizado";

export function ejecutar(inicial: EstadoDemo, actor: Actor, a: Accion): Efecto {
  const estado = op.vencerPedidos(inicial);
  const falla = (error: string): Efecto => ({ estado, error });
  const de = (r: { ok: true; valor: EstadoDemo } | { ok: false; error: string }): Efecto =>
    r.ok ? { estado: r.valor } : falla(r.error);

  if (actor.rol !== (DE_RESTAURANTE.has(a.tipo) ? "restaurante" : "oficinista")) return falla(PROHIBIDO);

  // Nadie toca pedidos ni pases ajenos (RNF-06).
  if ("pedidoId" in a) {
    const p = estado.pedidos.find((x) => x.id === a.pedidoId);
    const duenio = actor.rol === "restaurante" ? p?.restauranteId : p?.usuarioId;
    if (!p || duenio !== actor.id) return falla(PROHIBIDO);
  }
  if ("paseId" in a) {
    const p = estado.pases.find((x) => x.id === a.paseId);
    const duenio = actor.rol === "restaurante" ? p?.restauranteId : p?.usuarioId;
    if (duenio !== actor.id) return falla(PROHIBIDO);
  }
  const usuario = estado.usuarios.find((u) => u.id === actor.id);

  switch (a.tipo) {
    case "pedir": {
      if (!usuario) return falla(PROHIBIDO);
      const r = op.crearPedido(estado, { ...a, usuarioId: usuario.id, clienteNombre: usuario.nombre });
      return r.ok ? { estado: r.valor.estado, pedidoId: r.valor.pedido.id } : falla(r.error);
    }
    case "cancelar":
      return de(op.cancelarPedido(estado, a.pedidoId));
    case "contratar": {
      if (!usuario) return falla(PROHIBIDO);
      if (a.pase !== "semanal" && a.pase !== "mensual") return falla("Tipo de pase inválido");
      const r = op.contratarPase(estado, {
        usuarioId: usuario.id,
        clienteNombre: usuario.nombre,
        restauranteId: a.restauranteId,
        tipo: a.pase,
        cuotas: a.cuotas,
        ahora: estado.reloj.hora,
      });
      return r.ok ? { estado: r.valor.estado } : falla(r.error);
    }
    case "elegir": {
      const pase = estado.pases.find((p) => p.id === a.paseId)!;
      const r = op.buscarRestaurante(estado, pase.restauranteId)!;
      if (!op.buscarPlato(r, a.platoId)) return falla("Ese plato no es de este restaurante");
      return de(op.elegirPlato(estado, a.paseId, a.dia, a.platoId));
    }
    case "saltar":
      return de(op.saltarDia(estado, a.paseId, a.dia));
    case "reprogramar":
      return de(op.reprogramarDia(estado, a.paseId, a.dia, a.destino));
    case "entregarPase":
      return de(op.entregarPase(estado, a.paseId));
    case "fallarPago":
      return de(op.fallarPago(estado, a.paseId));
    case "aceptar":
      return op.aceptarPedido(estado, a.pedidoId);
    case "rechazar":
      return { estado: op.rechazarPedido(estado, a.pedidoId) };
    case "avanzar":
      return { estado: op.avanzarPedido(estado, a.pedidoId) };
    case "simular": {
      const r = pedidoEntrante(estado, actor.id);
      return r.ok ? { estado: r.valor.estado, pedidoId: r.valor.pedido.id } : falla(r.error);
    }
    case "editarPlato": {
      const { precioBs, porcionesTotal, agotado } = a.cambios;
      for (const n of [precioBs, porcionesTotal]) {
        if (n !== undefined && !Number.isFinite(n)) return falla("Número inválido");
      }
      // Solo se copian los campos editables: no se puede tocar el stock vendido.
      const cambios = Object.fromEntries(
        Object.entries({ precioBs, porcionesTotal, agotado }).filter(([, v]) => v !== undefined),
      );
      return { estado: op.actualizarPlato(estado, actor.id, a.platoId, cambios) };
    }
    case "reutilizarMenu":
      return de(op.reutilizarMenu(estado, actor.id));
    case "nuevoPlato":
      return de(op.agregarPlato(estado, actor.id, a));
    case "abrir":
      return {
        estado: {
          ...estado,
          restaurantes: estado.restaurantes.map((r) =>
            r.id === actor.id ? { ...r, abierto: a.abierto === true } : r,
          ),
        },
      };
    case "configurar": {
      const { cupoPasesDia, platoDefectoId, hlp, descuentos } = a.ajustes;
      const ajustes = Object.fromEntries(
        Object.entries({ cupoPasesDia, platoDefectoId, hlp, descuentos }).filter(([, v]) => v !== undefined),
      );
      return de(op.configurarRestaurante(estado, actor.id, ajustes));
    }
    default:
      return falla("Acción desconocida");
  }
}

/** Lo que cada quien puede ver: nunca pedidos, pagos ni ventas de otros. */
export function vista(inicial: EstadoDemo, actor: Actor): EstadoDemo {
  const estado = op.vencerPedidos(inicial);
  const cliente = actor.rol === "oficinista";
  const propio = (x: { usuarioId: string; restauranteId: string }) =>
    (cliente ? x.usuarioId : x.restauranteId) === actor.id;
  const pases = estado.pases.filter(propio);
  return {
    ...estado,
    restaurantes: estado.restaurantes.map((r) =>
      !cliente && r.id === actor.id ? r : { ...r, historial: [] },
    ),
    pedidos: estado.pedidos.filter(propio),
    comisiones: cliente
      ? []
      : estado.comisiones.filter((c) =>
          c.paseId
            ? pases.some((p) => p.id === c.paseId)
            : estado.pedidos.some((p) => p.id === c.pedidoId && p.restauranteId === actor.id),
        ),
    // El cliente necesita saber el cupo ocupado, pero no de quién es cada pase.
    pases: cliente
      ? [
          ...pases,
          ...estado.pases
            .filter((p) => !propio(p))
            .map((p, i) => ({
              ...p,
              id: `ajeno-${i}`,
              usuarioId: "otro",
              clienteNombre: "",
              precioPactadoBs: 0,
              creditos: p.creditos.map((c) => ({ ...c, platoId: null })),
            })),
        ]
      : pases,
    pagos: estado.pagos.filter((p) =>
      cliente
        ? p.usuarioId === actor.id
        : pases.some((x) => x.id === p.paseId) ||
          estado.pedidos.some((x) => x.id === p.pedidoId && x.restauranteId === actor.id),
    ),
  };
}
