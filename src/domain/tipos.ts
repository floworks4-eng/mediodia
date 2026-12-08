// Tipos del dominio de mediodía. No dependen de React ni de Next:
// los usa el frontend de demo y los reutilizará el backend.

export type Rol = "oficinista" | "restaurante";

export type Dia = 0 | 1 | 2 | 3 | 4; // lunes..viernes

export const DIAS: readonly string[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

export interface Plato {
  id: string;
  nombre: string;
  descripcion: string;
  precioBs: number;
  porcionesTotal: number;
  porcionesDisp: number;
  agotado: boolean;
}

export interface Restaurante {
  id: string;
  nombre: string;
  zona: string;
  direccion: string;
  descripcion: string;
  /** Hora límite para elegir plato del pase (HLP), formato HH:MM. */
  hlp: string;
  cupoPasesDia: number;
  aceptaRecoger: boolean;
  aceptaEntrega: boolean;
  costoEntregaBs: number;
  platoDefectoId: string;
  platos: Plato[];
}

export type Modalidad = "recoger" | "entrega";

export type EstadoPedido = "pendiente" | "confirmado" | "listo" | "entregado" | "rechazado";

export interface Pedido {
  id: string;
  usuarioId: string;
  restauranteId: string;
  platoId: string;
  cantidad: number;
  modalidad: Modalidad;
  totalBs: number;
  estado: EstadoPedido;
  motivo?: string;
  creadoEn: string;
  idempotencyKey: string;
}

export type TipoPase = "semanal" | "mensual";

export type EstadoCredito = "reservado" | "elegido" | "saltado" | "consumido";

export interface Credito {
  dia: Dia;
  platoId: string | null; // null = plato por defecto
  estado: EstadoCredito;
}

export interface Pase {
  id: string;
  usuarioId: string;
  restauranteId: string;
  tipo: TipoPase;
  /** Precio fijado al contratar (RN0). */
  precioPactadoBs: number;
  almuerzos: number;
  creditos: Credito[];
  creadoEn: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  rol: Rol;
  detalle: string;
  restauranteId?: string;
}

export interface Reloj {
  dia: Dia;
  hora: string; // HH:MM
}

export interface EstadoDemo {
  version: number;
  reloj: Reloj;
  usuarioId: string;
  usuarios: Usuario[];
  restaurantes: Restaurante[];
  pedidos: Pedido[];
  pases: Pase[];
}

export type Resultado<T> = { ok: true; valor: T } | { ok: false; error: string };
