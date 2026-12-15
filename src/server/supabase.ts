import "server-only";
import type { Rpc } from "./datos";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clave = process.env.SUPABASE_SECRET_KEY;

export const configurada = Boolean(url && clave);

/** Llama a una función de Postgres con la clave secreta (solo en el servidor). */
export const rpc: Rpc = async (funcion, argumentos = {}) => {
  const res = await fetch(`${url}/rest/v1/rpc/${funcion}`, {
    method: "POST",
    headers: { apikey: clave!, "Content-Type": "application/json" },
    body: JSON.stringify(argumentos),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Base de datos (${res.status}): ${await res.text()}`);
  return res.json();
};
