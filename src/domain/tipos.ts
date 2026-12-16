// Tipos del dominio de mediodía. No dependen de React ni de Next:
// los usa el frontend de demo y los reutilizará el backend.

export type Dia = 0 | 1 | 2 | 3 | 4; // lunes..viernes

export const DIAS: readonly string[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

export type Categoria = "casera" | "tipica" | "vegetariana" | "parrilla" | "pollo" | "saludable";

export const CATEGORIAS: { id: Categoria; nombre: string }[] = [
  { id: "casera", nombre: "Casera" },
  { id: "tipica", nombre: "Típica paceña" },
  { id: "pollo", nombre: "Pollo" },
  { id: "parrilla", nombre: "Parrilla" },
  { id: "vegetariana", nombre: "Vegetariana" },
  { id: "saludable", nombre: "Saludable" },
];

export type Seccion = "Almuerzos completos" | "Segundos" | "Sopas" | "Bebidas";

export interface Plato {
  id: string;
  nombre: string;
  descripcion: string;
  seccion: Seccion;
  precioBs: number;
  porcionesTotal: number;
  porcionesDisp: number;
  agotado: boolean;
  popular?: boolean;
  /** Colores de la ilustración del plato. */
  colores: string[];
}

export interface VentaDia {
  dia: string;
  ventasBs: number;
  pedidos: number;
}

export interface Restaurante {
  id: string;
  nombre: string;
  categoria: Categoria;
  etiquetas: string[];
  zona: string;
  direccion: string;
  descripcion: string;
  rating: number;
  resenas: number;
  /** Minutos estimados de preparación [mínimo, máximo]. */
  tiempoMin: [number, number];
  distanciaKm: number;
  costoEntregaBs: number;
  aceptaRecoger: boolean;
  aceptaEntrega: boolean;
  abierto: boolean;
  /** Hora límite para elegir plato del pase (HLP), formato HH:MM. */
  hlp: string;
  /** Hora límite para saltar un día (HLS). Por defecto 09:00. */
  hls?: string;
  /** Descuento del pase sobre el almuerzo suelto (0 a 0,25). */
  descuentos?: Record<TipoPase, number>;
  cupoPasesDia: number;
  platoDefectoId: string;
  /** Degradado de la portada. */
  colores: [string, string];
  platos: Plato[];
  menuAnterior?: {
    dia: Dia;
    platos: Pick<Plato, "id" | "precioBs" | "porcionesTotal">[];
  };
  /** Ventas de los días anteriores (para métricas del negocio). */
  historial: VentaDia[];
}

export type Modalidad = "recoger" | "entrega";
export type MetodoPago = "qr" | "efectivo";
export type EstadoPedido =
  "pendiente" | "confirmado" | "listo" | "entregado" | "rechazado" | "cancelado" | "vencido";

export interface ItemPedido {
  platoId: string;
  cantidad: number;
  precioBs: number;
}

export interface Pedido {
  id: string;
  /** Código corto para recoger, por ejemplo "A-24". */
  codigo: string;
  usuarioId: string;
  clienteNombre: string;
  restauranteId: string;
  items: ItemPedido[];
  modalidad: Modalidad;
  /** Hora de recojo o entrega elegida (HH:MM). */
  hora: string;
  pago: MetodoPago;
  subtotalBs: number;
  entregaBs: number;
  totalBs: number;
  estado: EstadoPedido;
  motivo?: string;
  /** Día del reloj de demo en que se creó. */
  creadoDia?: Dia;
  /** Hora del reloj de demo en que se creó (HH:MM). */
  creadoEn: string;
  idempotencyKey: string;
}

export type TipoPase = "semanal" | "mensual";

export type EstadoCredito = "reservado" | "elegido" | "saltado" | "consumido";

export interface Credito {
  dia: Dia;
  platoId: string | null; // null = plato por defecto
  estado: EstadoCredito;
  /** Día saltado que se reprogramó: a qué día pasó su almuerzo (RN4). */
  movidoA?: Dia;
}

export interface Pase {
  id: string;
  usuarioId: string;
  clienteNombre: string;
  restauranteId: string;
  tipo: TipoPase;
  /** Precio fijado al contratar (RN0). */
  precioPactadoBs: number;
  almuerzos: number;
  creditos: Credito[];
  creadoEn: string;
  /** "suspendido": falló un pago y deja de reservar cupo (RN9). */
  estado?: "activo" | "suspendido";
  /** 1 = pago único; 4 = mensual en cuotas semanales. */
  cuotas?: 1 | 4;
}

export interface Pago {
  id: string;
  usuarioId: string;
  pedidoId?: string;
  paseId?: string;
  cuota?: number;
  montoBs: number;
  metodo: MetodoPago;
  estado: "pendiente" | "pagado" | "fallido";
}

export interface Usuario {
  id: string;
  nombre: string;
  detalle: string;
}

export interface Reloj {
  dia: Dia;
  hora: string; // HH:MM
}

export interface LineaCarrito {
  platoId: string;
  cantidad: number;
}

export interface Carrito {
  restauranteId: string;
  lineas: LineaCarrito[];
}

/** Comisión de plataforma registrada por almuerzos entregados (RN12). */
export interface Comision {
  id: string;
  pedidoId?: string;
  paseId?: string;
  dia: Dia;
  baseBs: number;
  tasa: number;
  montoBs: number;
}

export interface EstadoDemo {
  comisiones: Comision[];
  version: number;
  reloj: Reloj;
  /** Oficinista que usa la app de clientes. */
  usuarioId: string;
  /** Restaurante que usa el sistema del negocio. */
  restauranteActivoId: string;
  usuarios: Usuario[];
  restaurantes: Restaurante[];
  pedidos: Pedido[];
  pases: Pase[];
  pagos: Pago[];
  carrito: Carrito | null;
  /** Número para generar códigos de pedido. */
  secuencia: number;
}

export type Resultado<T> = { ok: true; valor: T } | { ok: false; error: string };
