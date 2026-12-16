// Métricas del negocio para el panel del restaurante. Todo se calcula a
// partir de los pedidos y pases: no hay números inventados en la pantalla.

import { buscarRestaurante, ESTADOS_QUE_COCINAN, produccion } from "./operaciones";
import { COMISION, comision } from "./precios";
import { DIAS, type EstadoDemo, type Pedido, type Plato, type VentaDia } from "./tipos";

export interface Metricas {
  ventasBs: number;
  pedidos: number;
  ticketPromedioBs: number;
  comisionBs: number;
  comisionesHoy: { pedidos: number; semanal: number; mensual: number; total: number };
  netoBs: number;
  pendientes: number;
  enPreparacion: number;
  listos: number;
  entregados: number;
  rechazados: number;
  porHora: { hora: string; ventasBs: number; pedidos: number }[];
  topPlatos: { plato: Plato; cantidad: number; ventasBs: number }[];
  semana: VentaDia[];
  variacionVsAyer: number | null;
  porcionesVendidas: number;
  porcionesTotales: number;
  cocinarHoy: number;
  porAgotarse: Plato[];
  pasesActivos: number;
  ingresoPasesBs: number;
  qrBs: number;
  efectivoBs: number;
  clientesUnicos: number;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

/** Pedidos que cuentan como venta: aceptados en adelante (no pendientes, rechazados ni cancelados). */
export function esVenta(p: Pedido) {
  return ESTADOS_QUE_COCINAN.includes(p.estado);
}

/**
 * Compara con el mismo día de la semana anterior *a la misma hora*: el
 * historial guarda el día completo, así que se toma la parte proporcional
 * del horario de almuerzo (11:00 a 15:00) que ya pasó.
 */
export function variacion(ventasHoyBs: number, anterior: VentaDia | undefined, hora: string): number | null {
  if (!anterior || anterior.ventasBs <= 0) return null;
  const [h, m] = hora.split(":").map(Number);
  const fraccion = Math.min(1, Math.max(0, (h * 60 + m - 11 * 60) / (4 * 60)));
  if (fraccion === 0) return null;
  const esperado = anterior.ventasBs * fraccion;
  return Math.round(((ventasHoyBs - esperado) / esperado) * 100);
}

function pedidosDeHoy(estado: EstadoDemo, restauranteId: string) {
  const hoy = estado.reloj.dia;
  return estado.pedidos.filter((p) => p.restauranteId === restauranteId && (p.creadoDia ?? hoy) === hoy);
}

// La comisión corresponde al día de entrega, aunque el pedido se haya creado antes.
function comisionesDeHoy(estado: EstadoDemo, restauranteId: string): Metricas["comisionesHoy"] {
  const pedidos = new Set(estado.pedidos.filter((p) => p.restauranteId === restauranteId).map((p) => p.id));
  const pases = new Map(
    estado.pases.filter((p) => p.restauranteId === restauranteId).map((p) => [p.id, p.tipo]),
  );
  const suma = { pedidos: 0, semanal: 0, mensual: 0, total: 0 };
  for (const c of estado.comisiones) {
    if (c.dia !== estado.reloj.dia) continue;
    const tipo = c.paseId
      ? pases.get(c.paseId)
      : c.pedidoId && pedidos.has(c.pedidoId)
        ? "pedidos"
        : undefined;
    if (!tipo) continue;
    suma[tipo] = redondear(suma[tipo] + c.montoBs);
    suma.total = redondear(suma.total + c.montoBs);
  }
  return suma;
}

export function metricas(estado: EstadoDemo, restauranteId: string): Metricas | null {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return null;
  const pedidos = pedidosDeHoy(estado, r.id);
  const ventas = pedidos.filter(esVenta);
  const ventasBs = redondear(ventas.reduce((s, p) => s + p.totalBs, 0));
  const comisionBs = comision(ventasBs, "suelto");

  const horas = ["11", "12", "13", "14", "15"];
  const porHora = horas.map((h) => {
    const enHora = ventas.filter((p) => p.creadoEn.slice(0, 2) === h);
    return { hora: `${h}:00`, ventasBs: enHora.reduce((s, p) => s + p.totalBs, 0), pedidos: enHora.length };
  });

  const cantidades = new Map<string, { cantidad: number; ventasBs: number }>();
  for (const item of ventas.flatMap((p) => p.items)) {
    const actual = cantidades.get(item.platoId) ?? { cantidad: 0, ventasBs: 0 };
    cantidades.set(item.platoId, {
      cantidad: actual.cantidad + item.cantidad,
      ventasBs: actual.ventasBs + item.cantidad * item.precioBs,
    });
  }
  const topPlatos = r.platos
    .map((plato) => ({ plato, ...(cantidades.get(plato.id) ?? { cantidad: 0, ventasBs: 0 }) }))
    .sort((a, b) => b.cantidad - a.cantidad);

  // Derivar el historial evita duplicar ventas cuando se retrocede el reloj.
  const anteriores = DIAS.slice(0, estado.reloj.dia).map((nombre, dia) => {
    const delDia = estado.pedidos.filter(
      (p) => p.restauranteId === r.id && p.creadoDia === dia && esVenta(p),
    );
    return {
      dia: nombre.slice(0, 3),
      pedidos: delDia.length,
      ventasBs: redondear(delDia.reduce((s, p) => s + p.totalBs, 0)),
    };
  });
  const historial = [...r.historial, ...anteriores].slice(-5);
  const ayer = historial[historial.length - 1];
  const pases = estado.pases.filter((p) => p.restauranteId === r.id && p.estado !== "suspendido");

  return {
    ventasBs,
    pedidos: ventas.length,
    ticketPromedioBs: ventas.length ? redondear(ventasBs / ventas.length) : 0,
    comisionBs,
    comisionesHoy: comisionesDeHoy(estado, r.id),
    netoBs: redondear(ventasBs - comisionBs),
    pendientes: pedidos.filter((p) => p.estado === "pendiente").length,
    enPreparacion: pedidos.filter((p) => p.estado === "confirmado").length,
    listos: pedidos.filter((p) => p.estado === "listo").length,
    entregados: pedidos.filter((p) => p.estado === "entregado").length,
    rechazados: pedidos.filter((p) => p.estado === "rechazado").length,
    porHora,
    topPlatos,
    semana: [...historial, { dia: "Hoy", ventasBs, pedidos: ventas.length }],
    variacionVsAyer: variacion(ventasBs, ayer, estado.reloj.hora),
    porcionesVendidas: r.platos.reduce((s, p) => s + (p.porcionesTotal - p.porcionesDisp), 0),
    porcionesTotales: r.platos.reduce((s, p) => s + p.porcionesTotal, 0),
    cocinarHoy: produccion(estado, r.id, estado.reloj.dia).reduce((s, l) => s + l.total, 0),
    porAgotarse: r.platos.filter((p) => !p.agotado && p.porcionesDisp > 0 && p.porcionesDisp <= 5),
    pasesActivos: pases.length,
    ingresoPasesBs: pases.reduce((s, p) => s + p.precioPactadoBs, 0),
    qrBs: ventas.filter((p) => p.pago === "qr").reduce((s, p) => s + p.totalBs, 0),
    efectivoBs: ventas.filter((p) => p.pago === "efectivo").reduce((s, p) => s + p.totalBs, 0),
    clientesUnicos: new Set(ventas.map((p) => p.clienteNombre)).size,
  };
}

export interface FilaCliente {
  nombre: string;
  pedidos: number;
  gastoBs: number;
  ultimo: string;
  pase: string | null;
}

export function clientes(estado: EstadoDemo, restauranteId: string): FilaCliente[] {
  const filas = new Map<string, FilaCliente>();
  for (const p of estado.pedidos.filter((x) => x.restauranteId === restauranteId && esVenta(x))) {
    const f = filas.get(p.clienteNombre) ?? {
      nombre: p.clienteNombre,
      pedidos: 0,
      gastoBs: 0,
      ultimo: "",
      pase: null,
    };
    f.pedidos += 1;
    f.gastoBs += p.totalBs;
    if (p.creadoEn > f.ultimo) f.ultimo = p.creadoEn;
    filas.set(p.clienteNombre, f);
  }
  for (const pase of estado.pases.filter((x) => x.restauranteId === restauranteId)) {
    const f = filas.get(pase.clienteNombre) ?? {
      nombre: pase.clienteNombre,
      pedidos: 0,
      gastoBs: 0,
      ultimo: "—",
      pase: null,
    };
    f.pase = pase.tipo === "semanal" ? "Semanal" : "Mensual";
    f.gastoBs += pase.precioPactadoBs;
    filas.set(pase.clienteNombre, f);
  }
  return [...filas.values()].sort((a, b) => b.gastoBs - a.gastoBs);
}

/** Cierre del día en CSV (se descarga desde Finanzas). */
export function cierreCsv(estado: EstadoDemo, restauranteId: string): string {
  const r = buscarRestaurante(estado, restauranteId);
  if (!r) return "";
  const filas = [
    ["codigo", "hora", "cliente", "platos", "modalidad", "pago", "total_bs", "comision_bs", "neto_bs"],
  ];
  for (const p of pedidosDeHoy(estado, r.id).filter(esVenta)) {
    const platos = p.items
      .map((i) => `${i.cantidad}x ${r.platos.find((x) => x.id === i.platoId)?.nombre}`)
      .join(" + ");
    const c = comision(p.totalBs, "suelto");
    filas.push([
      p.codigo,
      p.creadoEn,
      p.clienteNombre,
      platos,
      p.modalidad,
      p.pago,
      p.totalBs.toFixed(2),
      c.toFixed(2),
      (p.totalBs - c).toFixed(2),
    ]);
  }
  return filas.map((f) => f.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export const TASA_COMISION = COMISION.suelto;
