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
import { semilla, VERSION_DATOS } from "@/data/semilla";
import * as op from "@/domain/operaciones";
import { pedidoEntrante } from "@/domain/simulacion";
import type {
  Dia,
  EstadoDemo,
  MetodoPago,
  Modalidad,
  Pedido,
  Plato,
  TipoPase,
  Usuario,
} from "@/domain/tipos";
import { nuevoId } from "@/lib/formato";

const CLAVE = "mediodia-demo";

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
  cambiarRestauranteActivo: (id: string) => void;
  cambiarReloj: (dia: Dia, hora: string) => void;
  reiniciar: () => void;
  // Cliente
  agregarAlCarrito: (restauranteId: string, platoId: string) => boolean;
  cambiarCantidad: (platoId: string, cantidad: number) => void;
  vaciarCarrito: () => void;
  confirmarPedido: (datos: {
    modalidad: Modalidad;
    hora: string;
    pago: MetodoPago;
    idempotencyKey: string;
  }) => Pedido | null;
  cancelar: (pedidoId: string) => void;
  contratar: (restauranteId: string, tipo: TipoPase) => boolean;
  elegir: (paseId: string, dia: Dia, platoId: string) => void;
  saltar: (paseId: string, dia: Dia) => void;
  // Negocio
  aceptar: (pedidoId: string) => void;
  rechazar: (pedidoId: string) => void;
  avanzar: (pedidoId: string) => void;
  simularPedido: () => void;
  actualizarPlato: (
    platoId: string,
    cambios: Partial<Pick<Plato, "precioBs" | "porcionesTotal" | "agotado">>,
  ) => void;
  agregarPlato: (datos: {
    nombre: string;
    precioBs: number;
    porciones: number;
    seccion: Plato["seccion"];
  }) => boolean;
  alternarAbierto: () => void;
}

const Contexto = createContext<DemoApi | null>(null);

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
        if (datos.version === VERSION_DATOS) setEstado(datos);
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

  // Sincroniza pestañas abiertas (la app del cliente y el sistema del restaurante lado a lado).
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
    const negocio = () => actual().restauranteActivoId;

    return {
      estado,
      listo,
      usuario,
      avisos,
      avisar,
      cerrarAviso: (id) => setAvisos((a) => a.filter((x) => x.id !== id)),
      cambiarUsuario: (id) => aplicar({ ...actual(), usuarioId: id, carrito: null }),
      cambiarRestauranteActivo: (id) => aplicar({ ...actual(), restauranteActivoId: id }),
      cambiarReloj: (dia, hora) => aplicar({ ...actual(), reloj: { dia, hora } }),
      reiniciar: () => {
        aplicar(semilla());
        avisar("Datos de demo reiniciados", "info");
      },

      agregarAlCarrito: (restauranteId, platoId) => {
        const e = actual();
        const r = op.buscarRestaurante(e, restauranteId);
        const plato = r && op.buscarPlato(r, platoId);
        if (!r || !plato || !op.disponible(plato)) {
          avisar("Ese plato ya no está disponible", "error");
          return false;
        }
        const mismo = e.carrito?.restauranteId === restauranteId ? e.carrito : null;
        if (e.carrito && !mismo) avisar(`Empezaste un pedido nuevo en ${r.nombre}`, "info");
        const lineas = mismo?.lineas ?? [];
        const linea = lineas.find((l) => l.platoId === platoId);
        if ((linea?.cantidad ?? 0) + 1 > plato.porcionesDisp) {
          avisar(`Solo quedan ${plato.porcionesDisp} porciones de ${plato.nombre}`, "error");
          return false;
        }
        const nuevas = linea
          ? lineas.map((l) => (l.platoId === platoId ? { ...l, cantidad: l.cantidad + 1 } : l))
          : [...lineas, { platoId, cantidad: 1 }];
        aplicar({ ...e, carrito: { restauranteId, lineas: nuevas } });
        return true;
      },
      cambiarCantidad: (platoId, cantidad) => {
        const e = actual();
        if (!e.carrito) return;
        const lineas = e.carrito.lineas
          .map((l) => (l.platoId === platoId ? { ...l, cantidad: Math.max(0, Math.min(10, cantidad)) } : l))
          .filter((l) => l.cantidad > 0);
        aplicar({ ...e, carrito: lineas.length ? { ...e.carrito, lineas } : null });
      },
      vaciarCarrito: () => aplicar({ ...actual(), carrito: null }),
      confirmarPedido: (datos) => {
        const e = actual();
        if (!e.carrito) return null;
        const r = op.crearPedido(e, {
          ...datos,
          usuarioId: usuario.id,
          clienteNombre: usuario.nombre,
          restauranteId: e.carrito.restauranteId,
          lineas: e.carrito.lineas,
        });
        if (!r.ok) {
          avisar(r.error, "error");
          return null;
        }
        aplicar({ ...r.valor.estado, carrito: null });
        return r.valor.pedido;
      },
      cancelar: (pedidoId) => {
        const r = op.cancelarPedido(actual(), pedidoId);
        if (!r.ok) return avisar(r.error, "error");
        aplicar(r.valor);
        avisar("Pedido cancelado. No se te cobró nada.", "info");
      },
      contratar: (restauranteId, tipo) => {
        const r = op.contratarPase(actual(), {
          usuarioId: usuario.id,
          clienteNombre: usuario.nombre,
          restauranteId,
          tipo,
          ahora: actual().reloj.hora,
        });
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
        avisar("Día saltado. Ese almuerzo no se cocinará.", "info");
      },

      aceptar: (pedidoId) => {
        const r = op.aceptarPedido(actual(), pedidoId);
        aplicar(r.estado);
        if (r.error) avisar(r.error, "error");
      },
      rechazar: (pedidoId) => {
        aplicar(op.rechazarPedido(actual(), pedidoId));
        avisar("Pedido rechazado", "info");
      },
      avanzar: (pedidoId) => aplicar(op.avanzarPedido(actual(), pedidoId)),
      simularPedido: () => {
        const r = pedidoEntrante(actual(), negocio());
        if (!r.ok) return avisar(r.error, "error");
        aplicar(r.valor.estado);
        avisar(`Nuevo pedido ${r.valor.pedido.codigo} de ${r.valor.pedido.clienteNombre}`);
      },
      actualizarPlato: (platoId, cambios) =>
        aplicar(op.actualizarPlato(actual(), negocio(), platoId, cambios)),
      agregarPlato: (datos) => {
        const r = op.agregarPlato(actual(), negocio(), datos);
        if (!r.ok) {
          avisar(r.error, "error");
          return false;
        }
        aplicar(r.valor);
        avisar(`${datos.nombre} agregado a la carta`);
        return true;
      },
      alternarAbierto: () => {
        const e = actual();
        const r = op.buscarRestaurante(e, negocio());
        if (!r) return;
        aplicar({
          ...e,
          restaurantes: e.restaurantes.map((x) => (x.id === r.id ? { ...x, abierto: !x.abierto } : x)),
        });
        avisar(r.abierto ? "Pausaste los pedidos" : "Vuelves a recibir pedidos", "info");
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
