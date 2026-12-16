// Forma de cada petición. Las reglas de negocio se comprueban después, en src/domain.

import { z } from "zod";
import type { Accion } from "@/domain/acciones";

const id = z.string().min(1).max(80);
const dia = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const numero = z.number().finite().min(0).max(100_000);
const seccion = z.enum(["Almuerzos completos", "Segundos", "Sopas", "Bebidas"]);
const tipoPase = z.enum(["semanal", "mensual"]);

const accion = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("pedir"),
    restauranteId: id,
    lineas: z
      .array(z.object({ platoId: id, cantidad: z.number().int().min(1).max(20) }))
      .min(1)
      .max(20),
    modalidad: z.enum(["entrega", "recoger"]),
    hora,
    pago: z.enum(["qr", "efectivo"]),
    idempotencyKey: id,
  }),
  z.object({ tipo: z.literal("cancelar"), pedidoId: id }),
  z.object({
    tipo: z.literal("contratar"),
    restauranteId: id,
    pase: tipoPase,
    cuotas: z.union([z.literal(1), z.literal(4)]),
  }),
  z.object({ tipo: z.literal("elegir"), paseId: id, dia, platoId: id }),
  z.object({ tipo: z.literal("saltar"), paseId: id, dia }),
  z.object({ tipo: z.literal("reprogramar"), paseId: id, dia, destino: dia }),
  z.object({ tipo: z.literal("entregarPase"), paseId: id }),
  z.object({ tipo: z.literal("fallarPago"), paseId: id }),
  z.object({ tipo: z.literal("aceptar"), pedidoId: id }),
  z.object({ tipo: z.literal("rechazar"), pedidoId: id }),
  z.object({ tipo: z.literal("avanzar"), pedidoId: id }),
  z.object({ tipo: z.literal("simular") }),
  z.object({
    tipo: z.literal("editarPlato"),
    platoId: id,
    cambios: z.object({
      precioBs: numero.optional(),
      porcionesTotal: numero.optional(),
      agotado: z.boolean().optional(),
    }),
  }),
  z.object({
    tipo: z.literal("nuevoPlato"),
    nombre: z.string().max(80),
    precioBs: numero,
    porciones: numero,
    seccion,
  }),
  z.object({ tipo: z.literal("reutilizarMenu") }),
  z.object({ tipo: z.literal("abrir"), abierto: z.boolean() }),
  z.object({
    tipo: z.literal("configurar"),
    ajustes: z.object({
      cupoPasesDia: numero.optional(),
      platoDefectoId: id.optional(),
      hlp: hora.optional(),
      descuentos: z.object({ semanal: numero, mensual: numero }).optional(),
    }),
  }),
]);

/** La acción ya validada (sin campos de más), o null si no tiene la forma esperada. */
export function validarAccion(cuerpo: unknown): Accion | null {
  const r = accion.safeParse(cuerpo);
  return r.success ? (r.data as Accion) : null;
}

const sesion = z.object({ rol: z.enum(["oficinista", "restaurante"]), id: z.string().max(80).optional() });

export function validarSesion(cuerpo: unknown) {
  const r = sesion.safeParse(cuerpo);
  return r.success ? r.data : null;
}

const reloj = z.object({ dia, hora });

export function validarReloj(cuerpo: unknown) {
  const r = reloj.safeParse(cuerpo);
  return r.success ? r.data : null;
}
