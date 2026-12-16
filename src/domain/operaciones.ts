// Casos de uso puros sobre el estado de la demo. Cada operación recibe el
// estado actual y devuelve uno nuevo (o un error con un mensaje claro).

import { descontarPorciones } from "./inventario";
import { ALMUERZOS, DESCUENTO, precioPase, totalPedido, COMISION, comision } from "./precios";
import { DIAS } from "./tipos";
import type {
  Credito,
  Dia,
  EstadoDemo,
  EstadoPedido,
  ItemPedido,
  LineaCarrito,
  MetodoPago,
  Modalidad,
  Pago,
  Pase,
  Pedido,
  Plato,
  Restaurante,
  Resultado,
  TipoPase,
  Comision,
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
  if (repetido) {
    if (repetido.usuarioId !== datos.usuarioId) return error("Vuelve a intentar el pedido");
    return { ok: true, valor: { estado, pedido: repetido } };
  }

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
    creadoDia: estado.reloj.dia,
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
  // El cobro se registra al aceptar: un pedido rechazado o vencido no cuesta nada.
  const cobrado = registrarPago(conPlatos, {
    id: `pago-${pedido.id}`,
    usuarioId: pedido.usuarioId,
    pedidoId: pedido.id,
    montoBs: pedido.totalBs,
    metodo: pedido.pago,
    estado: pedido.pago === "qr" ? "pagado" : "pendiente",
  });
  return { estado: reemplazarPedido(cobrado, { ...pedido, estado: "confirmado" }) };
}

/** Un solo cobro por identificador (RN8). */
function registrarPago(estado: EstadoDemo, pago: Pago): EstadoDemo {
  if (estado.pagos.some((p) => p.id === pago.id)) return estado;
  return { ...estado, pagos: [...estado.pagos, pago] };
}

export const MINUTOS_PARA_RESPONDER = 10;
const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));

/** Un pedido sin respuesta en 10 minutos vence (RN5). */
export function vencerPedidos(estado: EstadoDemo): EstadoDemo {
  const vence = (p: Pedido) => {
    if (p.estado !== "pendiente") return false;
    const dia = p.creadoDia ?? estado.reloj.dia;
    if (dia !== estado.reloj.dia) return estado.reloj.dia > dia;
    return minutos(estado.reloj.hora) - minutos(p.creadoEn) >= MINUTOS_PARA_RESPONDER;
  };
  if (!estado.pedidos.some(vence)) return estado;
  const motivo = "El restaurante no respondió a tiempo";
  return {
    ...estado,
    pedidos: estado.pedidos.map((p) => (vence(p) ? { ...p, estado: "vencido", motivo } : p)),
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
  const avanzado = reemplazarPedido(estado, { ...pedido, estado: siguiente });
  if (siguiente !== "entregado") return avanzado;
  // El efectivo se cobra al entregar.
  const cobrado: EstadoDemo = {
    ...avanzado,
    pagos: avanzado.pagos.map((x) => (x.pedidoId === pedido.id ? { ...x, estado: "pagado" } : x)),
  };
  const datos = {
    id: `com-${pedido.id}`,
    pedidoId: pedido.id,
    dia: estado.reloj.dia,
    baseBs: pedido.totalBs,
  };
  return registrarComision(cobrado, datos, "suelto");
}

// ---------- Carta del restaurante ----------

/** El reloj de la demo recorre una semana laboral. Solo conservamos el día anterior. */
export function cambiarDia(estado: EstadoDemo, dia: Dia): EstadoDemo {
  const anterior = estado.reloj.dia;
  if (dia === anterior) return estado;
  // Los pedidos antiguos sin fecha pertenecen al día que se está cerrando.
  const pedidos = estado.pedidos.map((p) => (p.creadoDia == null ? { ...p, creadoDia: anterior } : p));
  const comprometidas = new Map<string, number>();
  for (const pedido of pedidos) {
    if (pedido.creadoDia !== dia || !ESTADOS_QUE_COCINAN.includes(pedido.estado)) continue;
    for (const item of pedido.items) {
      comprometidas.set(item.platoId, (comprometidas.get(item.platoId) ?? 0) + item.cantidad);
    }
  }
  return {
    ...estado,
    pedidos,
    reloj: { ...estado.reloj, dia },
    restaurantes: estado.restaurantes.map((r) => ({
      ...r,
      platos: r.platos.map((p) => {
        const vendidas = comprometidas.get(p.id) ?? 0;
        const total = Math.max(p.porcionesTotal, vendidas);
        return { ...p, porcionesTotal: total, porcionesDisp: total - vendidas, agotado: total === vendidas };
      }),
      menuAnterior:
        dia === anterior + 1
          ? {
              dia: anterior,
              platos: r.platos.map(({ id, precioBs, porcionesTotal }) => ({ id, precioBs, porcionesTotal })),
            }
          : undefined,
    })),
  };
}

export function reutilizarMenu(estado: EstadoDemo, restauranteId: string): Resultado<EstadoDemo> {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r?.menuAnterior || r.menuAnterior.dia + 1 !== estado.reloj.dia) {
    return error("No hay una carta del día anterior para este restaurante");
  }
  const anteriores = new Map(r.menuAnterior.platos.map((p) => [p.id, p]));
  if (!r.platos.some((p) => anteriores.has(p.id))) return error("No hay platos para recuperar");
  const platos = r.platos.map((p) => {
    const ayer = anteriores.get(p.id);
    if (!ayer) return p;
    // Las porciones descontadas no vuelven al inventario al repetir la acción.
    const vendidas = p.porcionesTotal - p.porcionesDisp;
    const total = Math.max(vendidas, ayer.porcionesTotal);
    return {
      ...p,
      precioBs: ayer.precioBs,
      porcionesTotal: total,
      porcionesDisp: total - vendidas,
      agotado: total === vendidas || (p.agotado && p.porcionesDisp > 0),
    };
  });
  return { ok: true, valor: reemplazarRestaurante(estado, { ...r, platos }) };
}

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

const activo = (p: Pase) => p.estado !== "suspendido";

export function paseActivo(estado: EstadoDemo, usuarioId: string, restauranteId: string): Pase | undefined {
  return estado.pases.find(
    (p) => activo(p) && p.usuarioId === usuarioId && p.restauranteId === restauranteId,
  );
}

export function pasesDelDia(estado: EstadoDemo, restauranteId: string, dia: Dia): number {
  return estado.pases
    .filter((p) => activo(p) && p.restauranteId === restauranteId)
    .reduce((s, p) => s + almuerzosDelDia(p, dia), 0);
}

/** Almuerzos de un pase en un día: el propio más los reprogramados hacia ese día. */
export function almuerzosDelDia(p: Pase, dia: Dia): number {
  const credito = p.creditos.find((c) => c.dia === dia);
  if (!credito || credito.estado === "saltado") return 0;
  return 1 + p.creditos.filter((c) => c.movidoA === dia).length;
}

export interface NuevoPase {
  usuarioId: string;
  clienteNombre: string;
  restauranteId: string;
  tipo: TipoPase;
  ahora: string;
  cuotas?: 1 | 4;
}

/** Contrata un pase: precio fijado (RN0), uno por restaurante (RN7), respeta el cupo diario (RN10). */
export function contratarPase(
  estado: EstadoDemo,
  datos: NuevoPase,
): Resultado<{ estado: EstadoDemo; pase: Pase }> {
  const r = buscarRestaurante(estado, datos.restauranteId);
  if (!r) return error("Restaurante no encontrado");
  if (paseActivo(estado, datos.usuarioId, r.id)) return error("Ya tienes un pase activo en este restaurante");
  const lleno = ([0, 1, 2, 3, 4] as Dia[]).find((d) => pasesDelDia(estado, r.id, d) >= r.cupoPasesDia);
  if (lleno !== undefined) return error(`No hay cupo de pases el ${DIAS[lleno].toLowerCase()}`);

  const precioBase = buscarPlato(r, r.platoDefectoId)?.precioBs ?? r.platos[0].precioBs;
  const creditos: Credito[] = ([0, 1, 2, 3, 4] as Dia[]).map((dia) => ({
    dia,
    platoId: null,
    // Los días que ya pasaron en la semana de demo no quedan disponibles.
    estado: dia < estado.reloj.dia ? "saltado" : "reservado",
  }));
  const cuotas = datos.tipo === "mensual" && datos.cuotas === 4 ? 4 : 1;
  const pase: Pase = {
    estado: "activo",
    cuotas,
    id: `pase-${estado.pases.length + 1}-${r.id}`,
    usuarioId: datos.usuarioId,
    clienteNombre: datos.clienteNombre,
    restauranteId: r.id,
    tipo: datos.tipo,
    precioPactadoBs: precioPase(precioBase, datos.tipo, descuentoDe(r, datos.tipo)),
    almuerzos: ALMUERZOS[datos.tipo],
    creditos,
    creadoEn: datos.ahora,
  };
  // Pago simulado: único, o la primera de 4 cuotas semanales.
  let conPase: EstadoDemo = { ...estado, pases: [...estado.pases, pase] };
  for (let cuota = 1; cuota <= cuotas; cuota++) {
    conPase = registrarPago(conPase, {
      id: `pago-${pase.id}-${cuota}`,
      usuarioId: pase.usuarioId,
      paseId: pase.id,
      cuota,
      montoBs: Math.round((pase.precioPactadoBs / cuotas) * 100) / 100,
      metodo: "qr",
      estado: cuota === 1 ? "pagado" : "pendiente",
    });
  }
  return { ok: true, valor: { estado: conPase, pase } };
}

export function descuentoDe(r: Restaurante, tipo: TipoPase): number {
  return r.descuentos?.[tipo] ?? DESCUENTO[tipo];
}

/** Precio que tendría contratar (o renovar) hoy. */
export function precioVigente(r: Restaurante, tipo: TipoPase): number {
  const base = buscarPlato(r, r.platoDefectoId)?.precioBs ?? r.platos[0].precioBs;
  return precioPase(base, tipo, descuentoDe(r, tipo));
}

/** Simula que un pago falla: el pase queda suspendido y libera su cupo (RN9). */
export function fallarPago(estado: EstadoDemo, paseId: string): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (!pase || !activo(pase)) return error("Ese pase no está activo");
  const propios = estado.pagos.filter((p) => p.paseId === paseId);
  const fallido = propios.find((p) => p.estado === "pendiente") ?? propios[propios.length - 1];
  return {
    ok: true,
    valor: {
      ...estado,
      pases: estado.pases.map((p) => (p.id === paseId ? { ...p, estado: "suspendido" } : p)),
      pagos: estado.pagos.map((p) => (p.id === fallido?.id ? { ...p, estado: "fallido" } : p)),
    },
  };
}

// ---------- Configuración del restaurante ----------

export interface Ajustes {
  cupoPasesDia?: number;
  platoDefectoId?: string;
  hlp?: string;
  descuentos?: Record<TipoPase, number>;
}

/** Cupo, hora límite, plato por defecto y descuentos. Los pases ya contratados no cambian (RN0). */
export function configurarRestaurante(
  estado: EstadoDemo,
  restauranteId: string,
  a: Ajustes,
): Resultado<EstadoDemo> {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return error("Restaurante no encontrado");
  if (a.cupoPasesDia !== undefined && !(Number.isInteger(a.cupoPasesDia) && a.cupoPasesDia >= 0)) {
    return error("El cupo debe ser un número de 0 en adelante");
  }
  if (a.platoDefectoId !== undefined && !buscarPlato(r, a.platoDefectoId))
    return error("Ese plato no existe");
  if (a.hlp !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.hlp)) return error("Hora inválida");
  const valido = (d: number) => d >= 0 && d <= 0.25;
  if (a.descuentos && !(valido(a.descuentos.semanal) && valido(a.descuentos.mensual))) {
    return error("El descuento va de 0 a 25 %");
  }
  return { ok: true, valor: reemplazarRestaurante(estado, { ...r, ...a }) };
}

function actualizarCredito(
  estado: EstadoDemo,
  paseId: string,
  dia: Dia,
  cambio: (c: Credito) => Credito,
  limite: (r: Restaurante) => string = (r) => r.hlp,
): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (!pase) return error("Pase no encontrado");
  const r = buscarRestaurante(estado, pase.restauranteId)!;
  const credito = pase.creditos.find((c) => c.dia === dia);
  if (!credito || credito.estado === "saltado" || credito.estado === "consumido") {
    return error("Ese día ya no se puede cambiar");
  }
  if (!activo(pase)) return error("Tu pase está suspendido por un pago fallido");
  if (!antesDeHlp(estado, { ...r, hlp: limite(r) }, dia)) {
    return error(`Pasó la hora límite (${limite(r)})`);
  }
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

export const HORA_PARA_SALTAR = "09:00";

/** Saltar un día: el crédito caduca (decisión P2 de la especificación). */
export function saltarDia(estado: EstadoDemo, paseId: string, dia: Dia): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (pase?.creditos.some((c) => c.movidoA === dia)) {
    return error("Ese día tiene un almuerzo reprogramado y no se puede saltar");
  }
  return actualizarCredito(
    estado,
    paseId,
    dia,
    (c) => ({ ...c, estado: "saltado" }),
    (r) => r.hls ?? HORA_PARA_SALTAR,
  );
}

/** Pasa el almuerzo de un día saltado a otro día de la misma semana con cupo (RN4). */
export function reprogramarDia(
  estado: EstadoDemo,
  paseId: string,
  dia: Dia,
  destino: Dia,
): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (!pase) return error("Pase no encontrado");
  if (!activo(pase)) return error("Tu pase está suspendido por un pago fallido");
  const r = buscarRestaurante(estado, pase.restauranteId)!;
  const origen = pase.creditos.find((c) => c.dia === dia);
  if (!origen || origen.estado !== "saltado" || origen.movidoA !== undefined || dia < estado.reloj.dia) {
    return error("Ese día no se puede reprogramar");
  }
  const llegada = pase.creditos.find((c) => c.dia === destino);
  if (!llegada || llegada.estado === "saltado" || llegada.estado === "consumido") {
    return error("Elige un día con almuerzo reservado");
  }
  if (!antesDeHlp(estado, r, destino)) return error(`Pasó la hora límite (${r.hlp})`);
  if (pasesDelDia(estado, r.id, destino) >= r.cupoPasesDia) {
    return error(`No hay cupo el ${DIAS[destino].toLowerCase()}`);
  }
  const creditos = pase.creditos.map((c) => (c.dia === dia ? { ...c, movidoA: destino } : c));
  return {
    ok: true,
    valor: { ...estado, pases: estado.pases.map((p) => (p.id === paseId ? { ...p, creditos } : p)) },
  };
}

/** El restaurante entrega los almuerzos del día de un pase y se registra la comisión (CA-16). */
export function entregarPase(estado: EstadoDemo, paseId: string): Resultado<EstadoDemo> {
  const pase = estado.pases.find((p) => p.id === paseId);
  if (!pase || !activo(pase)) return error("Ese pase no está activo");
  const dia = estado.reloj.dia;
  const credito = pase.creditos.find((c) => c.dia === dia);
  if (!credito || credito.estado === "saltado") return error("Ese pase no tiene almuerzo hoy");
  if (credito.estado === "consumido") return error("Ese almuerzo ya se entregó");
  const creditos = pase.creditos.map((c) => (c.dia === dia ? { ...c, estado: "consumido" as const } : c));
  const baseBs = Math.round((pase.precioPactadoBs / pase.almuerzos) * almuerzosDelDia(pase, dia) * 100) / 100;
  const conEntrega = {
    ...estado,
    pases: estado.pases.map((p) => (p.id === paseId ? { ...p, creditos } : p)),
  };
  return {
    ok: true,
    valor: registrarComision(conEntrega, { id: `com-${paseId}-${dia}`, paseId, dia, baseBs }, pase.tipo),
  };
}

/** Una sola comisión por entrega. */
function registrarComision(
  estado: EstadoDemo,
  datos: Pick<Comision, "id" | "pedidoId" | "paseId" | "dia" | "baseBs">,
  modelo: keyof typeof COMISION,
): EstadoDemo {
  if (estado.comisiones.some((c) => c.id === datos.id)) return estado;
  const nueva = { ...datos, tasa: COMISION[modelo], montoBs: comision(datos.baseBs, modelo) };
  return { ...estado, comisiones: [...estado.comisiones, nueva] };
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
      .filter(
        (p) =>
          p.restauranteId === r.id &&
          (p.creadoDia ?? estado.reloj.dia) === dia &&
          ESTADOS_QUE_COCINAN.includes(p.estado),
      )
      .flatMap((p) => p.items)
      .filter((i) => i.platoId === plato.id)
      .reduce((s, i) => s + i.cantidad, 0);
    const pases = estado.pases
      .filter((p) => activo(p) && p.restauranteId === r.id)
      .reduce((s, p) => {
        const c = p.creditos.find((x) => x.dia === dia);
        return (c?.platoId ?? r.platoDefectoId) === plato.id ? s + almuerzosDelDia(p, dia) : s;
      }, 0);
    return { plato, sueltos, pases, total: sueltos + pases };
  });
}
