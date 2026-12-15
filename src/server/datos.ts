// Lectura y escritura del estado. La función "rpc" llama a Postgres; las pruebas usan otra.

import type { EstadoDemo } from "@/domain/tipos";
import { aEstado, aFilas, type Filas } from "./filas";

export type Rpc = (funcion: string, argumentos?: object) => Promise<unknown>;

export async function leer(rpc: Rpc): Promise<{ estado: EstadoDemo; version: number } | null> {
  const f = (await rpc("leer_estado")) as Filas;
  // Sin restaurantes cargados todavía no hay nada que servir.
  return f.restaurante.length ? { estado: aEstado(f), version: f.config.version } : null;
}

/**
 * Aplica un cambio sobre los datos actuales. Si alguien escribió mientras tanto,
 * vuelve a leer y aplica la regla otra vez: así no se vende dos veces la última porción.
 */
export async function cambiar<T extends { estado: EstadoDemo }>(
  rpc: Rpc,
  cambio: (actual: EstadoDemo) => T,
  intentos = 8,
): Promise<T | null> {
  for (let i = 0; ; i++) {
    const actual = await leer(rpc);
    if (!actual) return null;
    const nuevo = cambio(actual.estado);
    if (nuevo.estado === actual.estado) return nuevo;
    try {
      await rpc("guardar_estado", { p_version: actual.version, p: aFilas(nuevo.estado) });
      return nuevo;
    } catch (e) {
      if (i >= intentos || !String(e).includes("conflicto de version")) throw e;
    }
  }
}
