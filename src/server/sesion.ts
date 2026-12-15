import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Actor, Rol } from "@/domain/acciones";

// Sesión de demostración: se elige un usuario sin contraseña (decisión P7), pero la
// cookie va firmada para que nadie pueda hacerse pasar por otro editándola.

const nombre = (rol: Rol) => `mediodia-${rol}`;
const firma = (texto: string) =>
  createHmac("sha256", process.env.SUPABASE_SECRET_KEY!).update(texto).digest("base64url");

export const esRol = (v: unknown): v is Rol => v === "oficinista" || v === "restaurante";

export async function abrirSesion({ rol, id }: Actor) {
  (await cookies()).set(nombre(rol), `${id}.${firma(`${rol}:${id}`)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function leerSesion(rol: Rol): Promise<Actor | null> {
  const [id, recibida] = (await cookies()).get(nombre(rol))?.value.split(".") ?? [];
  if (!id || !recibida) return null;
  const a = Buffer.from(recibida);
  const b = Buffer.from(firma(`${rol}:${id}`));
  return a.length === b.length && timingSafeEqual(a, b) ? { rol, id } : null;
}
