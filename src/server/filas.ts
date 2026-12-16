// Traducción entre las tablas de la base y el estado que usan las reglas.

import { VERSION_DATOS } from "@/data/semilla";
import type { Dia, EstadoDemo } from "@/domain/tipos";

/** Lunes de la semana de demostración: los días 0 a 4 se guardan como fechas. */
export const SEMANA = "2026-12-14";

const fecha = (dia: number) =>
  new Date(Date.parse(`${SEMANA}T00:00:00Z`) + dia * 86_400_000).toISOString().slice(0, 10);
const dia = (f: string) =>
  ((Date.parse(`${f}T00:00:00Z`) - Date.parse(`${SEMANA}T00:00:00Z`)) / 86_400_000) as Dia;
const hhmm = (h: string) => h.slice(0, 5);

/* eslint-disable @typescript-eslint/no-explicit-any -- filas sin tipar que llegan de la base */
export type Filas = Record<string, any>;

export function aEstado(f: Filas): EstadoDemo {
  return {
    version: VERSION_DATOS,
    reloj: { dia: f.config.dia, hora: hhmm(f.config.hora) },
    secuencia: f.config.secuencia,
    usuarioId: f.usuario[0]?.id ?? "",
    restauranteActivoId: f.restaurante[0]?.id ?? "",
    carrito: null,
    usuarios: f.usuario.map((u: any) => ({ id: u.id, nombre: u.nombre, detalle: u.detalle })),
    restaurantes: f.restaurante.map((r: any) => ({
      id: r.id,
      nombre: r.nombre,
      categoria: r.categoria,
      menuAnterior: r.menu_anterior ?? undefined,
      etiquetas: r.etiquetas,
      zona: r.zona,
      direccion: r.direccion,
      descripcion: r.descripcion,
      rating: Number(r.rating ?? 0),
      resenas: r.resenas,
      tiempoMin: [r.tiempo_min, r.tiempo_max],
      distanciaKm: Number(r.distancia_km ?? 0),
      costoEntregaBs: Number(r.costo_entrega_bs),
      aceptaRecoger: r.acepta_recoger,
      aceptaEntrega: r.acepta_entrega,
      abierto: r.abierto,
      hlp: hhmm(r.hlp),
      hls: hhmm(r.hls),
      cupoPasesDia: r.cupo_pases_dia,
      platoDefectoId: r.plato_defecto_id ?? f.plato.find((p: any) => p.restaurante_id === r.id)?.id ?? "",
      colores: [r.color_1 ?? "#f2c14e", r.color_2 ?? "#e07a3f"],
      descuentos: { semanal: Number(r.descuento_semanal), mensual: Number(r.descuento_mensual) },
      historial: r.historial,
      platos: f.plato
        .filter((p: any) => p.restaurante_id === r.id)
        .map((p: any) => ({
          id: p.id,
          nombre: p.nombre,
          descripcion: p.descripcion,
          seccion: p.seccion,
          precioBs: Number(p.precio_bs),
          porcionesTotal: p.porciones_total,
          porcionesDisp: p.porciones_disp,
          agotado: p.agotado,
          popular: p.popular,
          colores: p.colores,
        })),
    })),
    pedidos: f.pedido.map((p: any) => ({
      id: p.id,
      codigo: p.codigo,
      usuarioId: p.usuario_id ?? "simulado",
      clienteNombre: p.cliente_nombre,
      restauranteId: p.restaurante_id,
      items: f.pedido_item
        .filter((i: any) => i.pedido_id === p.id)
        .map((i: any) => ({ platoId: i.plato_id, cantidad: i.cantidad, precioBs: Number(i.precio_unit_bs) })),
      modalidad: p.modalidad,
      hora: hhmm(p.hora),
      pago: p.pago,
      subtotalBs: Number(p.subtotal_bs),
      entregaBs: Number(p.entrega_bs),
      totalBs: Number(p.total_bs),
      estado: p.estado,
      motivo: p.motivo ?? undefined,
      creadoDia: p.creado_dia,
      creadoEn: hhmm(p.creado_hora),
      idempotencyKey: p.idempotency_key,
    })),
    pases: f.pase.map((p: any) => ({
      id: p.id,
      usuarioId: p.usuario_id,
      clienteNombre: p.cliente_nombre,
      restauranteId: p.restaurante_id,
      tipo: p.tipo,
      precioPactadoBs: Number(p.precio_pactado_bs),
      almuerzos: p.almuerzos,
      estado: p.estado === "activo" ? "activo" : "suspendido",
      cuotas: p.cuotas,
      creadoEn: hhmm(p.creado_hora),
      creditos: f.credito
        .filter((c: any) => c.pase_id === p.id)
        .map((c: any) => ({
          dia: dia(c.fecha),
          platoId: c.plato_id,
          estado: c.estado,
          movidoA: c.movido_a ?? undefined,
        })),
    })),
    comisiones: (f.comision ?? []).map((c: any) => ({
      id: c.id,
      pedidoId: c.pedido_id ?? undefined,
      paseId: c.pase_id ?? undefined,
      dia: dia(c.fecha),
      baseBs: Number(c.base_bs),
      tasa: Number(c.pct),
      montoBs: Number(c.monto_bs),
    })),
    pagos: f.pago.map((p: any) => ({
      id: p.id,
      usuarioId: p.usuario_id ?? "simulado",
      pedidoId: p.pedido_id ?? undefined,
      paseId: p.pase_id ?? undefined,
      cuota: p.cuota ?? undefined,
      montoBs: Number(p.monto_bs),
      metodo: p.metodo,
      estado: p.estado,
    })),
  };
}

export function aFilas(e: EstadoDemo): Filas {
  const real = (id: string) => (e.usuarios.some((u) => u.id === id) ? id : null);
  return {
    config: { dia: e.reloj.dia, hora: e.reloj.hora, secuencia: e.secuencia },
    restaurante: e.restaurantes.map((r) => ({
      id: r.id,
      abierto: r.abierto,
      hlp: r.hlp,
      hls: r.hls ?? "09:00",
      cupo_pases_dia: r.cupoPasesDia,
      plato_defecto_id: r.platoDefectoId || null,
      descuento_semanal: r.descuentos?.semanal ?? 0.1,
      descuento_mensual: r.descuentos?.mensual ?? 0.15,
    })),
    plato: e.restaurantes.flatMap((r) =>
      r.platos.map((p) => ({
        id: p.id,
        restaurante_id: r.id,
        nombre: p.nombre,
        descripcion: p.descripcion,
        seccion: p.seccion,
        precio_bs: p.precioBs,
        porciones_total: p.porcionesTotal,
        porciones_disp: p.porcionesDisp,
        agotado: p.agotado,
        popular: p.popular ?? false,
        colores: p.colores,
      })),
    ),
    // La base guarda primero lo más antiguo, para que "orden" respete la antigüedad.
    pedido: [...e.pedidos].reverse().map((p) => ({
      id: p.id,
      codigo: p.codigo,
      usuario_id: real(p.usuarioId),
      cliente_nombre: p.clienteNombre,
      restaurante_id: p.restauranteId,
      modalidad: p.modalidad,
      hora: p.hora,
      pago: p.pago,
      subtotal_bs: p.subtotalBs,
      entrega_bs: p.entregaBs,
      total_bs: p.totalBs,
      estado: p.estado,
      motivo: p.motivo ?? null,
      idempotency_key: p.idempotencyKey,
      creado_dia: p.creadoDia ?? e.reloj.dia,
      creado_hora: p.creadoEn,
    })),
    pedido_item: e.pedidos.flatMap((p) =>
      p.items.map((i) => ({
        pedido_id: p.id,
        plato_id: i.platoId,
        cantidad: i.cantidad,
        precio_unit_bs: i.precioBs,
      })),
    ),
    pase: e.pases.map((p) => ({
      id: p.id,
      usuario_id: p.usuarioId,
      restaurante_id: p.restauranteId,
      tipo: p.tipo,
      semana_inicio: SEMANA,
      precio_pactado_bs: p.precioPactadoBs,
      almuerzos: p.almuerzos,
      estado: p.estado ?? "activo",
      cliente_nombre: p.clienteNombre,
      creado_hora: p.creadoEn,
      cuotas: p.cuotas ?? 1,
    })),
    credito: e.pases.flatMap((p) =>
      p.creditos.map((c) => ({
        pase_id: p.id,
        fecha: fecha(c.dia),
        plato_id: c.platoId,
        estado: c.estado,
        es_defecto: c.platoId === null,
        movido_a: c.movidoA ?? null,
      })),
    ),
    comision: e.comisiones.map((c) => ({
      id: c.id,
      pedido_id: c.pedidoId ?? null,
      pase_id: c.paseId ?? null,
      fecha: fecha(c.dia),
      base_bs: c.baseBs,
      pct: c.tasa,
      monto_bs: c.montoBs,
    })),
    pago: e.pagos.map((p) => ({
      id: p.id,
      usuario_id: real(p.usuarioId),
      pedido_id: p.pedidoId ?? null,
      pase_id: p.paseId ?? null,
      monto_bs: p.montoBs,
      metodo: p.metodo,
      estado: p.estado,
      cuota: p.cuota ?? null,
    })),
  };
}
