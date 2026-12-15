// Postgres en memoria (PGlite) con las migraciones reales del proyecto.

import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { semilla } from "@/data/semilla";
import type { Rpc } from "@/server/datos";

const CARPETA = new URL("../../supabase/migrations/", import.meta.url);

export async function basePrueba({ conCarta = true } = {}) {
  const db = new PGlite();
  // Lo que Supabase ya trae y las migraciones dan por hecho.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
  `);
  for (const archivo of readdirSync(CARPETA).sort()) {
    await db.exec(readFileSync(new URL(archivo, CARPETA), "utf8"));
  }
  if (conCarta) await cargarCarta(db);

  const rpc: Rpc = async (funcion, argumentos = {}) => {
    const valores = Object.values(argumentos).map((v) => (typeof v === "object" ? JSON.stringify(v) : v));
    const marcas = valores.map((_, i) => `$${i + 1}`).join(", ");
    const r = await db.query<{ v: unknown }>(`select public.${funcion}(${marcas}) as v`, valores);
    return r.rows[0].v;
  };
  return { db, rpc };
}

/** Restaurantes y platos de la demo, solo para las pruebas. */
async function cargarCarta(db: PGlite) {
  for (const r of semilla().restaurantes) {
    await db.query(
      `insert into restaurante (id, nombre, categoria, etiquetas, zona, direccion, descripcion, rating,
         resenas, tiempo_min, tiempo_max, distancia_km, costo_entrega_bs, acepta_recoger, acepta_entrega,
         abierto, hlp, cupo_pases_dia, color_1, color_2)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
      [
        r.id,
        r.nombre,
        r.categoria,
        r.etiquetas,
        r.zona,
        r.direccion,
        r.descripcion,
        r.rating,
        r.resenas,
        r.tiempoMin[0],
        r.tiempoMin[1],
        r.distanciaKm,
        r.costoEntregaBs,
        r.aceptaRecoger,
        r.aceptaEntrega,
        r.abierto,
        r.hlp,
        r.cupoPasesDia,
        r.colores[0],
        r.colores[1],
      ],
    );
    for (const p of r.platos) {
      await db.query(
        `insert into plato (id, restaurante_id, nombre, descripcion, seccion, precio_bs, porciones_total,
           porciones_disp, agotado, popular, colores) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          p.id,
          r.id,
          p.nombre,
          p.descripcion,
          p.seccion,
          p.precioBs,
          p.porcionesTotal,
          p.porcionesTotal,
          false,
          p.popular ?? false,
          p.colores,
        ],
      );
    }
    await db.query("update restaurante set plato_defecto_id = $1 where id = $2", [r.platoDefectoId, r.id]);
  }
}
