"use client";

// Estado de la app. Con la base configurada se lee y se cambia por la API;
// sin ella vive en el navegador (localStorage). Las reglas son las mismas: src/domain.

import { usePathname } from "next/navigation";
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
import { ejecutar, type Accion, type Efecto, type Rol } from "@/domain/acciones";
import * as op from "@/domain/operaciones";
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
/** Con la base, en el navegador solo quedan el carrito y el usuario elegido. */
const CLAVE_SERVIDOR = "mediodia-seleccion";
const CADA_MS = 5000;

async function pedirApi(ruta: string, metodo = "GET", cuerpo?: object) {
  const res = await fetch(ruta, {
    method: metodo,
    headers: cuerpo ? { "Content-Type": "application/json" } : undefined,
    body: cuerpo && JSON.stringify(cuerpo),
    cache: "no-store",
  });
  return { status: res.status, datos: await res.json().catch(() => ({})) };
}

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
  /** true: los datos están en la base; false: en este navegador. */
  conBase: boolean;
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
  }) => Promise<Pedido | null>;
  cancelar: (pedidoId: string) => void;
  contratar: (restauranteId: string, tipo: TipoPase, cuotas?: 1 | 4) => Promise<boolean>;
  fallarPago: (paseId: string) => void;
  elegir: (paseId: string, dia: Dia, platoId: string) => void;
  saltar: (paseId: string, dia: Dia) => void;
  reprogramar: (paseId: string, dia: Dia, destino: Dia) => void;
  entregarPase: (paseId: string) => void;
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
  }) => Promise<boolean>;
  alternarAbierto: () => void;
  reutilizarMenu: () => Promise<void>;
  configurar: (ajustes: op.Ajustes) => void;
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

  const ruta = usePathname();
  const rol: Rol = ruta.startsWith("/negocio") ? "restaurante" : "oficinista";
  const enApp = ruta.startsWith("/app") || ruta.startsWith("/negocio");
  const [conBase, setConBase] = useState(false);
  const conBaseRef = useRef(false);
  const cola = useRef<Promise<unknown>>(Promise.resolve());
  const pendientes = useRef(0);

  const aplicar = useCallback((nuevo: EstadoDemo) => {
    estadoRef.current = nuevo;
    setEstado(nuevo);
  }, []);

  /** Mezcla los datos del servidor con lo que solo vive en este navegador. */
  const recibir = useCallback(
    (remoto: EstadoDemo) => {
      const { carrito, usuarioId, restauranteActivoId } = estadoRef.current;
      const existe = <T extends { id: string }>(lista: T[], id: string) =>
        lista.some((x) => x.id === id) ? id : (lista[0]?.id ?? id);
      aplicar({
        ...remoto,
        carrito,
        usuarioId: existe(remoto.usuarios, usuarioId),
        restauranteActivoId: existe(remoto.restaurantes, restauranteActivoId),
      });
    },
    [aplicar],
  );

  const refrescar = useCallback(async () => {
    const r = await pedirApi(`/api/estado?rol=${rol}`);
    if (r.status === 200 && pendientes.current === 0) recibir(r.datos.estado);
  }, [rol, recibir]);

  /** Abre la sesión del usuario elegido. Devuelve false si no hay base disponible. */
  const conectar = useCallback(async () => {
    const e = estadoRef.current;
    const id = rol === "oficinista" ? e.usuarioId : e.restauranteActivoId;
    let r = await pedirApi("/api/sesion", "POST", { rol, id });
    if (r.status === 404) r = await pedirApi("/api/sesion", "POST", { rol });
    if (r.status !== 200) return false;
    const clave = rol === "oficinista" ? "usuarioId" : "restauranteActivoId";
    aplicar({ ...estadoRef.current, [clave]: r.datos.id });
    conBaseRef.current = true;
    setConBase(true);
    await refrescar();
    return true;
  }, [rol, aplicar, refrescar]);

  // Carga lo guardado solo en el navegador para evitar diferencias con el render del servidor.
  // Es una sincronización con un sistema externo (localStorage), por eso el setState va en el efecto.
  useEffect(() => {
    let cancelado = false;
    const leerGuardado = (clave: string) => {
      try {
        return JSON.parse(localStorage.getItem(clave) ?? "null");
      } catch {
        localStorage.removeItem(clave);
        return null;
      }
    };
    const cargar = async () => {
      const local = leerGuardado(CLAVE) as EstadoDemo | null;
      if (local?.version === VERSION_DATOS) aplicar(local);
      if (enApp) {
        const seleccion = leerGuardado(CLAVE_SERVIDOR);
        const conectado = await conectar().catch(() => false);
        if (conectado && seleccion && !cancelado) {
          aplicar({ ...estadoRef.current, carrito: seleccion.carrito ?? null });
        }
      }
      if (!cancelado) setListo(true);
    };
    void cargar();
    return () => {
      cancelado = true;
    };
  }, [enApp, conectar, aplicar]);

  useEffect(() => {
    if (!listo) return;
    const { carrito, usuarioId, restauranteActivoId } = estado;
    if (conBase) {
      localStorage.setItem(CLAVE_SERVIDOR, JSON.stringify({ carrito, usuarioId, restauranteActivoId }));
    } else localStorage.setItem(CLAVE, JSON.stringify(estado));
  }, [estado, listo, conBase]);

  // Con la base, se consulta cada 5 s para ver los cambios del otro lado.
  useEffect(() => {
    if (!conBase || !enApp) return;
    const reloj = setInterval(() => void refrescar().catch(() => {}), CADA_MS);
    return () => clearInterval(reloj);
  }, [conBase, enApp, refrescar]);

  // Sin base, sincroniza pestañas abiertas (cliente y restaurante lado a lado).
  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (!conBaseRef.current && e.key === CLAVE && e.newValue) setEstado(JSON.parse(e.newValue));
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
    const actual = () => estadoRef.current;
    const negocio = () => actual().restauranteActivoId;

    const enServidor = async (accion: Accion): Promise<Efecto> => {
      let r = await pedirApi("/api/acciones", "POST", { rol, accion });
      if (r.status === 401 && (await conectar())) {
        r = await pedirApi("/api/acciones", "POST", { rol, accion });
      }
      if (r.status !== 200) return { estado: actual(), error: r.datos.error ?? "La base no está disponible" };
      recibir(r.datos.estado);
      return { estado: actual(), error: r.datos.error, pedidoId: r.datos.pedidoId };
    };

    /** Aplica una acción y muestra el error si no se pudo. */
    const hacer = async (accion: Accion): Promise<Efecto> => {
      let efecto: Efecto;
      if (conBaseRef.current) {
        pendientes.current++;
        // En fila: cada cambio espera al anterior.
        const turno = cola.current.then(() =>
          enServidor(accion).catch(() => ({ estado: actual(), error: "Sin conexión con el servidor" })),
        );
        cola.current = turno;
        efecto = await turno;
        pendientes.current--;
      } else {
        const id = rol === "oficinista" ? actual().usuarioId : negocio();
        efecto = ejecutar(actual(), { rol, id }, accion);
        aplicar(efecto.estado);
      }
      if (efecto.error) avisar(efecto.error, "error");
      return efecto;
    };

    /** Reloj y reinicio con la base: los atiende /api/demo (T60). */
    const demoEnBase = async (metodo: string, cuerpo?: object) => {
      const r = await pedirApi("/api/demo", metodo, cuerpo);
      if (r.status !== 200)
        return avisar("Con la base, el reloj y el reinicio están pendientes (T60)", "info");
      await refrescar();
    };

    const elegirSesion = (cambio: Partial<EstadoDemo>) => {
      aplicar({ ...actual(), ...cambio });
      if (conBaseRef.current) void conectar();
    };

    return {
      estado,
      listo,
      usuario,
      conBase,
      avisos,
      avisar,
      cerrarAviso: (id) => setAvisos((a) => a.filter((x) => x.id !== id)),
      cambiarUsuario: (id) => elegirSesion({ usuarioId: id, carrito: null }),
      cambiarRestauranteActivo: (id) => elegirSesion({ restauranteActivoId: id }),
      cambiarReloj: (dia, hora) => {
        if (conBaseRef.current) return void demoEnBase("POST", { dia, hora });
        aplicar(op.vencerPedidos({ ...op.cambiarDia(actual(), dia), reloj: { dia, hora } }));
      },
      reiniciar: () => {
        if (conBaseRef.current) return void demoEnBase("DELETE");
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
      confirmarPedido: async (datos) => {
        const { carrito } = actual();
        if (!carrito) return null;
        const r = await hacer({
          tipo: "pedir",
          ...datos,
          restauranteId: carrito.restauranteId,
          lineas: carrito.lineas,
        });
        if (r.error) return null;
        aplicar({ ...actual(), carrito: null });
        return actual().pedidos.find((p) => p.id === r.pedidoId) ?? null;
      },
      cancelar: async (pedidoId) => {
        const r = await hacer({ tipo: "cancelar", pedidoId });
        if (!r.error) avisar("Pedido cancelado. No se te cobró nada.", "info");
      },
      contratar: async (restauranteId, tipo, cuotas = 1) =>
        !(await hacer({ tipo: "contratar", restauranteId, pase: tipo, cuotas })).error,
      elegir: async (paseId, dia, platoId) => {
        if (!(await hacer({ tipo: "elegir", paseId, dia, platoId })).error) avisar("Plato elegido");
      },
      saltar: async (paseId, dia) => {
        const r = await hacer({ tipo: "saltar", paseId, dia });
        if (!r.error) avisar("Día saltado. Ese almuerzo no se cocinará.", "info");
      },
      reprogramar: async (paseId, dia, destino) => {
        const r = await hacer({ tipo: "reprogramar", paseId, dia, destino });
        if (!r.error) avisar("Almuerzo reprogramado");
      },
      entregarPase: async (paseId) => {
        const r = await hacer({ tipo: "entregarPase", paseId });
        if (!r.error) avisar("Entrega registrada");
      },
      fallarPago: async (paseId) => {
        const r = await hacer({ tipo: "fallarPago", paseId });
        if (!r.error) avisar("Pago fallido: el pase quedó suspendido", "info");
      },

      aceptar: (pedidoId) => void hacer({ tipo: "aceptar", pedidoId }),
      rechazar: async (pedidoId) => {
        const r = await hacer({ tipo: "rechazar", pedidoId });
        if (!r.error) avisar("Pedido rechazado", "info");
      },
      avanzar: (pedidoId) => void hacer({ tipo: "avanzar", pedidoId }),
      simularPedido: async () => {
        const r = await hacer({ tipo: "simular" });
        const pedido = actual().pedidos.find((p) => p.id === r.pedidoId);
        if (pedido) avisar(`Nuevo pedido ${pedido.codigo} de ${pedido.clienteNombre}`);
      },
      actualizarPlato: (platoId, cambios) => void hacer({ tipo: "editarPlato", platoId, cambios }),
      agregarPlato: async (datos) => {
        if ((await hacer({ tipo: "nuevoPlato", ...datos })).error) return false;
        avisar(`${datos.nombre} agregado a la carta`);
        return true;
      },
      alternarAbierto: async () => {
        const r = op.buscarRestaurante(actual(), negocio());
        if (!r) return;
        const efecto = await hacer({ tipo: "abrir", abierto: !r.abierto });
        if (!efecto.error) avisar(r.abierto ? "Pausaste los pedidos" : "Vuelves a recibir pedidos", "info");
      },
      reutilizarMenu: async () => {
        if (!(await hacer({ tipo: "reutilizarMenu" })).error) avisar("Carta de ayer aplicada");
      },
      configurar: async (ajustes) => {
        if (!(await hacer({ tipo: "configurar", ajustes })).error) avisar("Cambios guardados");
      },
    };
  }, [estado, listo, avisos, avisar, rol, conBase, aplicar, recibir, conectar, refrescar]);

  return <Contexto.Provider value={api}>{children}</Contexto.Provider>;
}

export function useDemo(): DemoApi {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useDemo debe usarse dentro de DemoProvider");
  return ctx;
}
