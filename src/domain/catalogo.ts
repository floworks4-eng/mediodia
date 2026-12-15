import { disponible } from "./operaciones";
import type { Modalidad, Restaurante } from "./tipos";

export interface Filtro {
  q?: string;
  categoria?: string;
  zona?: string;
  maxBs?: number;
  modalidad?: Modalidad;
}

const plano = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Catálogo filtrado (RF-01, RF-02). Con presupuesto, solo deja los platos que alcanzan. */
export function filtrarCatalogo(restaurantes: Restaurante[], f: Filtro): Restaurante[] {
  const q = plano(f.q?.trim() ?? "");
  return restaurantes
    .filter((r) => !f.categoria || r.categoria === f.categoria)
    .filter((r) => !f.zona || plano(r.zona) === plano(f.zona))
    .filter((r) => !f.modalidad || (f.modalidad === "recoger" ? r.aceptaRecoger : r.aceptaEntrega))
    .filter(
      (r) =>
        !q ||
        [r.nombre, r.zona, ...r.etiquetas, ...r.platos.map((p) => p.nombre)].some((t) =>
          plano(t).includes(q),
        ),
    )
    .map((r) => ({
      ...r,
      historial: [],
      platos: f.maxBs ? r.platos.filter((p) => disponible(p) && p.precioBs <= f.maxBs!) : r.platos,
    }))
    .filter((r) => r.platos.length > 0);
}
