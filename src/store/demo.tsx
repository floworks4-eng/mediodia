"use client";

// Estado de la demo sin backend: vive en el navegador (localStorage).
// Todas las reglas se delegan a src/domain, igual que hará el servidor.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { semilla } from "@/data/semilla";
import * as op from "@/domain/operaciones";
import type { Dia, EstadoDemo, Modalidad, TipoPase, Usuario } from "@/domain/tipos";
import { nuevoId } from "@/lib/formato";

const CLAVE = "mediodia-demo-v1";

export type TipoAviso = "ok" | "error" | "info";
export interface Aviso {
  id: string;
  tipo: TipoAviso;
  texto: string;
}

interface DemoApi {
  estado: EstadoDemo;
  listo: boolean;
  usuario: Usuario;
  avisos: Aviso[];
  avisar: (texto: string, tipo?: TipoAviso) => void;
  cerrarAviso: (id: string) => void;
  cambiarUsuario: (id: string) => void;
  cambiarReloj: (dia: Dia, hora: string) => void;
  reiniciar: () => void;
  pedir: (datos: {
    restauranteId: string;
    platoId: string;
    cantidad: number;
    modalidad: Modalidad;
    idempotencyKey: string;
  }) => boolean;
  aceptar: (pedidoId: string) => void;
  rechazar: (pedidoId: string) => void;
  avanzar: (pedidoId: string) => void;
  contratar: (restauranteId: string, tipo: TipoPase) => boolean;
  elegir: (paseId: string, dia: Dia, platoId: string) => void;
  saltar: (paseId: string, dia: Dia) => void;
  cambiarPorciones: (restauranteId: string, platoId: string, porciones: number) => void;
  marcarAgotado: (restauranteId: string, platoId: string, agotado: boolean) => void;
}

const Contexto = createContext<DemoApi | null>(null);

const ahora = () => new Date().toISOString();

export function DemoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoDemo>(semilla);
  const [listo, setListo] = useState(false);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const estadoRef = useRef(estado);
  useEffect(() => {
    estadoRef.current = estado;
  }, [estado]);

  // Carga lo guardado solo en el navegador para evitar diferencias con el render del servidor.
  // Es una sincronización con un sistema externo (localStorage), por eso el setState va en el efecto.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) {
        const datos = JSON.parse(guardado) as EstadoDemo;
        if (datos.version === semilla().version) setEstado(datos);
      }
    } catch {
      localStorage.removeItem(CLAVE);
    }
    setListo(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (listo) localStorage.setItem(CLAVE, JSON.stringify(estado));
  }, [estado, listo]);

  // Sincroniza pestañas abiertas (por ejemplo, oficinista y restaurante lado a lado).
  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key === CLAVE && e.newValue) setEstado(JSON.parse(e.newValue));
    };
    window.addEventListener("storage", alCambiar);
    return () => window.removeEventListener("storage", alCambiar);
  }, []);

  const avisar = useCallback((texto: string, tipo: TipoAviso = "ok") => {
    const id = nuevoId();
    setAvisos((a) => [...a.slice(-2), { id, tipo, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4200);
  }, []);

  const api = useMemo<DemoApi>(() => {
    const usuario = estado.usuarios.find((u) => u.id === estado.usuarioId) ?? estado.usuarios[0];
    const aplicar = (nuevo: EstadoDemo) => {
      estadoRef.current = nuevo;
      setEstado(nuevo);
    };
    const actual = () => estadoRef.current;

    return {
      estado,
      listo,
      usuario,
      avisos,
      avisar,
      cerrarAviso: (id) => setAvisos((a) => a.filter((x) => x.id !== id)),
      cambiarUsuario: (id) => aplicar({ ...actual(), usuarioId: id }),
      cambiarReloj: (dia, hora) => aplicar({ ...actual(), reloj: { dia, hora } }),
      reiniciar: () => {
        aplicar({ ...semilla(), usuarioId: actual().usuarioId });
        avisar("Datos de demo reiniciados", "info");
      },
      pedir: (datos) => {
        const r = op.crearPedido(actual(), { ...datos, usuarioId: usuario.id, ahora: ahora() });
        if (!r.ok) {
          avisar(r.error, "error");
          return false;
        }
        aplicar(r.valor.estado);
        return true;
      },
      aceptar: (pedidoId) => {
        const r = op.aceptarPedido(actual(), pedidoId);
        aplicar(r.estado);
        avisar(r.error ?? "Pedido confirmado: porciones descontadas", r.error ? "error" : "ok");
      },
      rechazar: (pedidoId) => {
        aplicar(op.rechazarPedido(actual(), pedidoId));
        avisar("Pedido rechazado", "info");
      },
      avanzar: (pedidoId) => aplicar(op.avanzarPedido(actual(), pedidoId)),
      contratar: (restauranteId, tipo) => {
        const r = op.contratarPase(actual(), { usuarioId: usuario.id, restauranteId, tipo, ahora: ahora() });
        if (!r.ok) {
          avisar(r.error, "error");
          return false;
        }
        aplicar(r.valor.estado);
        return true;
      },
      elegir: (paseId, dia, platoId) => {
        const r = op.elegirPlato(actual(), paseId, dia, platoId);
        if (!r.ok) return avisar(r.error, "error");
        aplicar(r.valor);
        avisar("Plato elegido");
      },
      saltar: (paseId, dia) => {
        const r = op.saltarDia(actual(), paseId, dia);
        if (!r.ok) return avisar(r.error, "error");
        aplicar(r.valor);
        avisar("Día saltado. Ese almuerzo no se cocinará", "info");
      },
      cambiarPorciones: (restauranteId, platoId, porciones) => {
        const e = actual();
        aplicar({
          ...e,
          restaurantes: e.restaurantes.map((r) =>
            r.id !== restauranteId
              ? r
              : {
                  ...r,
                  platos: r.platos.map((p) => {
                    if (p.id !== platoId) return p;
                    const vendidas = p.porcionesTotal - p.porcionesDisp;
                    const total = Math.max(vendidas, Math.min(200, porciones));
                    return {
                      ...p,
                      porcionesTotal: total,
                      porcionesDisp: total - vendidas,
                      agotado: total - vendidas === 0,
                    };
                  }),
                },
          ),
        });
      },
      marcarAgotado: (restauranteId, platoId, agotado) => {
        const e = actual();
        aplicar({
          ...e,
          restaurantes: e.restaurantes.map((r) =>
            r.id !== restauranteId
              ? r
              : { ...r, platos: r.platos.map((p) => (p.id === platoId ? { ...p, agotado } : p)) },
          ),
        });
      },
    };
  }, [estado, listo, avisos, avisar]);

  return <Contexto.Provider value={api}>{children}</Contexto.Provider>;
}

export function useDemo(): DemoApi {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useDemo debe usarse dentro de DemoProvider");
  return ctx;
}
