// Datos de demostración. Todos los restaurantes y clientes son ficticios.

import { aceptarPedido, avanzarPedido, rechazarPedido } from "@/domain/operaciones";
import { pedidoEntrante } from "@/domain/simulacion";
import type { Categoria, EstadoDemo, Plato, Restaurante, Seccion, VentaDia } from "@/domain/tipos";
import { generador, hash } from "@/lib/aleatorio";

export const VERSION_DATOS = 5;

// Paleta de ingredientes para las ilustraciones de platos.
const C = {
  carne: "#8a4b2a",
  pollo: "#d9893b",
  arroz: "#f1e6cf",
  papa: "#e9c46a",
  huevo: "#f6b819",
  tomate: "#e4572e",
  verde: "#6ba368",
  palta: "#9cc36a",
  salsa: "#e07a3f",
  mani: "#c99a5b",
  quinua: "#d8c48c",
  choclo: "#f4c542",
  chuno: "#5b4b52",
  remolacha: "#a23b5b",
  mocochinchi: "#b86b3c",
  limon: "#f2e863",
  fideo: "#f0c987",
  aji: "#d95d39",
};

type PlatoSemilla = [
  nombre: string,
  descripcion: string,
  seccion: Seccion,
  precio: number,
  porciones: number,
  colores: string[],
  popular?: boolean,
];

function restaurante(
  id: string,
  datos: Omit<
    Restaurante,
    "id" | "platos" | "historial" | "platoDefectoId" | "abierto" | "cupoPasesDia" | "hlp"
  >,
  platos: PlatoSemilla[],
  extra: Partial<Restaurante> = {},
): Restaurante {
  const lista: Plato[] = platos.map(
    ([nombre, descripcion, seccion, precioBs, porciones, colores, popular], i) => ({
      id: `${id}-p${i + 1}`,
      nombre,
      descripcion,
      seccion,
      precioBs,
      porcionesTotal: porciones,
      porcionesDisp: porciones,
      agotado: false,
      popular,
      colores,
    }),
  );
  return {
    id,
    ...datos,
    abierto: true,
    hlp: "10:30",
    cupoPasesDia: 15,
    platoDefectoId: lista[0].id,
    platos: lista,
    historial: historial(id),
    ...extra,
  };
}

function historial(id: string): VentaDia[] {
  const rnd = generador(hash(id));
  return ["Mar", "Mié", "Jue", "Vie", "Lun"].map((dia, i) => {
    const pedidos = rnd.entero(22, 46) + (i === 3 ? 8 : 0);
    return { dia: i === 4 ? "Lun ant." : dia, pedidos, ventasBs: pedidos * rnd.entero(31, 38) };
  });
}

const RESTAURANTES: Restaurante[] = [
  restaurante(
    "casa-illimani",
    {
      nombre: "Casa Illimani",
      categoria: "casera",
      etiquetas: ["Casera", "Sopa incluida"],
      zona: "Centro de La Paz",
      direccion: "Calle Potosí 940",
      descripcion: "Cocina de casa con sopa del día, segundo y refresco hervido.",
      rating: 4.8,
      resenas: 412,
      tiempoMin: [15, 25],
      distanciaKm: 0.8,
      costoEntregaBs: 5,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#ffd27a", "#ff9a5a"],
    },
    [
      [
        "Silpancho completo",
        "Entrada de sopa de maní y silpancho con arroz, papa, huevo y ensalada.",
        "Almuerzos completos",
        32,
        40,
        [C.carne, C.arroz, C.huevo, C.tomate, C.papa],
        true,
      ],
      [
        "Ají de fideo",
        "Sopa de quinua y ají de fideo con papa y carne.",
        "Almuerzos completos",
        30,
        30,
        [C.fideo, C.aji, C.papa, C.carne],
      ],
      [
        "Pollo al horno",
        "Incluye sopa de verduras y pollo al horno acompañado de arroz y ensalada.",
        "Almuerzos completos",
        30,
        28,
        [C.pollo, C.arroz, C.verde, C.tomate],
      ],
      ["Sopa de maní", "Clásica sopa de maní con papas fritas.", "Sopas", 14, 20, [C.mani, C.papa, C.verde]],
      ["Mocochinchi", "Refresco de durazno deshidratado.", "Bebidas", 6, 50, [C.mocochinchi, C.limon]],
    ],
  ),
  restaurante(
    "olla-tere",
    {
      nombre: "La Olla de Doña Tere",
      categoria: "tipica",
      etiquetas: ["Típica", "Porción generosa"],
      zona: "Centro de La Paz",
      direccion: "Calle Comercio 1180",
      descripcion: "Platos paceños de toda la vida, a pasos de la plaza Murillo.",
      rating: 4.7,
      resenas: 865,
      tiempoMin: [10, 20],
      distanciaKm: 1.4,
      costoEntregaBs: 0,
      aceptaRecoger: true,
      aceptaEntrega: false,
      colores: ["#ffb56b", "#e8613c"],
    },
    [
      [
        "Sajta de pollo",
        "Chairo, sajta de pollo con chuño, tunta y papa.",
        "Almuerzos completos",
        30,
        32,
        [C.aji, C.pollo, C.chuno, C.papa],
        true,
      ],
      [
        "Fricasé",
        "Sopa de fideo y fricasé de cerdo con mote.",
        "Almuerzos completos",
        32,
        20,
        [C.aji, C.carne, C.choclo],
      ],
      [
        "Pique macho",
        "Pique macho para uno con locoto y huevo.",
        "Segundos",
        38,
        6,
        [C.carne, C.papa, C.huevo, C.tomate, C.verde],
      ],
      [
        "Chairo paceño",
        "Sopa espesa con chuño, carne y verduras.",
        "Sopas",
        15,
        18,
        [C.chuno, C.carne, C.choclo],
      ],
      ["Linaza", "Refresco frío de linaza.", "Bebidas", 5, 40, [C.limon, C.mani]],
    ],
    { cupoPasesDia: 10 },
  ),
  restaurante(
    "verde-quinua",
    {
      nombre: "Verde Quinua",
      categoria: "vegetariana",
      etiquetas: ["Vegetariano", "Granos andinos"],
      zona: "Centro de La Paz",
      direccion: "Calle Ayacucho 312",
      descripcion: "Menú vegetariano con quinua, tarwi y verduras de temporada.",
      rating: 4.9,
      resenas: 238,
      tiempoMin: [20, 30],
      distanciaKm: 0.5,
      costoEntregaBs: 6,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#c8eaa8", "#6cbf8f"],
    },
    [
      [
        "Risotto de quinua",
        "Crema de zapallo y risotto de quinua con hongos.",
        "Almuerzos completos",
        34,
        22,
        [C.quinua, C.verde, C.mani, C.palta],
        true,
      ],
      [
        "Hamburguesa de lentejas",
        "Sopa de verduras, hamburguesa de lentejas y camote.",
        "Almuerzos completos",
        34,
        18,
        [C.carne, C.papa, C.verde, C.tomate],
      ],
      [
        "Bowl de tarwi",
        "Tarwi, palta, choclo, tomate y quinua.",
        "Segundos",
        30,
        15,
        [C.palta, C.choclo, C.tomate, C.quinua],
      ],
      ["Jugo verde", "Piña, apio y limón.", "Bebidas", 10, 30, [C.verde, C.limon]],
    ],
    { hlp: "10:00", cupoPasesDia: 8 },
  ),
  restaurante(
    "brasa-andina",
    {
      nombre: "Brasa Andina",
      categoria: "parrilla",
      etiquetas: ["Parrilla", "Al carbón"],
      zona: "Centro de La Paz",
      direccion: "Calle Yanacocha 540",
      descripcion: "Carnes a la parrilla con guarniciones caseras al mediodía.",
      rating: 4.6,
      resenas: 521,
      tiempoMin: [20, 35],
      distanciaKm: 2.1,
      costoEntregaBs: 7,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#ff9f80", "#c2410c"],
    },
    [
      [
        "Churrasco con arroz",
        "Sopa de arroz, churrasco, arroz, papa y ensalada.",
        "Almuerzos completos",
        36,
        25,
        [C.carne, C.arroz, C.papa, C.verde],
        true,
      ],
      ["Chorizo parrillero", "Chorizo, yuca y llajua.", "Segundos", 28, 20, [C.aji, C.papa, C.tomate]],
      [
        "Lomito saltado",
        "Lomito salteado con papas y arroz.",
        "Segundos",
        38,
        14,
        [C.carne, C.tomate, C.papa, C.arroz],
      ],
      ["Limonada", "Limonada fresca.", "Bebidas", 7, 40, [C.limon, C.verde]],
    ],
  ),
  restaurante(
    "rincon-chuquiago",
    {
      nombre: "El Rincón Chuquiago",
      categoria: "tipica",
      etiquetas: ["Típica", "Económico"],
      zona: "Centro de La Paz",
      direccion: "Calle Loayza 250",
      descripcion: "Almuerzo económico y abundante para oficinas del centro.",
      rating: 4.5,
      resenas: 1203,
      tiempoMin: [10, 15],
      distanciaKm: 1.1,
      costoEntregaBs: 4,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#ffe08a", "#f5a524"],
    },
    [
      [
        "Milanesa de pollo",
        "Sopa de arroz, milanesa con arroz y ensalada.",
        "Almuerzos completos",
        26,
        45,
        [C.pollo, C.arroz, C.verde, C.tomate],
        true,
      ],
      [
        "Lagua de choclo",
        "Lagua de choclo con carne asada.",
        "Almuerzos completos",
        26,
        25,
        [C.choclo, C.carne, C.papa],
      ],
      [
        "Thimpu de cordero",
        "Thimpu con chuño, papa y llajua.",
        "Segundos",
        30,
        12,
        [C.carne, C.chuno, C.papa, C.aji],
      ],
      ["Refresco del día", "Refresco hervido de la casa.", "Bebidas", 4, 60, [C.mocochinchi, C.limon]],
    ],
  ),
  restaurante(
    "bowl-altiplano",
    {
      nombre: "Bowl Altiplano",
      categoria: "saludable",
      etiquetas: ["Saludable", "Proteína"],
      zona: "Centro de La Paz",
      direccion: "Calle Mercado 1328",
      descripcion: "Bowls balanceados para volver liviano a la oficina.",
      rating: 4.8,
      resenas: 190,
      tiempoMin: [15, 20],
      distanciaKm: 1.8,
      costoEntregaBs: 6,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#b9e6e0", "#4fa3a5"],
    },
    [
      [
        "Bowl de pollo y quinua",
        "Pollo grillado, quinua, palta y verduras.",
        "Almuerzos completos",
        35,
        24,
        [C.pollo, C.quinua, C.palta, C.tomate],
        true,
      ],
      [
        "Bowl de trucha",
        "Trucha del Titicaca, arroz integral y ensalada.",
        "Almuerzos completos",
        38,
        14,
        [C.salsa, C.arroz, C.verde, C.limon],
      ],
      [
        "Ensalada andina",
        "Quinua, choclo, queso y hojas verdes.",
        "Segundos",
        28,
        16,
        [C.verde, C.choclo, C.quinua],
      ],
      ["Agua de coco", "Natural.", "Bebidas", 12, 20, [C.arroz, C.verde]],
    ],
    { cupoPasesDia: 12 },
  ),
  restaurante(
    "polleria-prado",
    {
      nombre: "Pollería El Prado",
      categoria: "pollo",
      etiquetas: ["Pollo", "Rápido"],
      zona: "Centro de La Paz",
      direccion: "Av. 16 de Julio 1650",
      descripcion: "Pollo a la broaster y al spiedo, listo en minutos.",
      rating: 4.4,
      resenas: 977,
      tiempoMin: [8, 15],
      distanciaKm: 1.6,
      costoEntregaBs: 5,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#ffc46b", "#ef6c2f"],
    },
    [
      [
        "Cuarto de pollo broaster",
        "Con arroz, papas fritas y plátano.",
        "Almuerzos completos",
        28,
        50,
        [C.pollo, C.papa, C.arroz, C.choclo],
        true,
      ],
      [
        "Pollo al spiedo",
        "Cuarto al spiedo con ensalada y arroz.",
        "Almuerzos completos",
        30,
        30,
        [C.pollo, C.verde, C.arroz],
      ],
      ["Alitas picantes", "6 alitas con salsa de locoto.", "Segundos", 26, 20, [C.aji, C.pollo, C.verde]],
      ["Gaseosa", "Personal.", "Bebidas", 6, 80, [C.chuno, C.limon]],
    ],
  ),
  restaurante(
    "sazon-yungueno",
    {
      nombre: "Sazón Yungueño",
      categoria: "casera",
      etiquetas: ["Casera", "Sabor de los Yungas"],
      zona: "Centro de La Paz",
      direccion: "Calle Socabaya 265",
      descripcion: "Recetas de los Yungas: yuca, plátano y café de altura.",
      rating: 4.7,
      resenas: 156,
      tiempoMin: [20, 30],
      distanciaKm: 2.6,
      costoEntregaBs: 8,
      aceptaRecoger: true,
      aceptaEntrega: true,
      colores: ["#ffd0a8", "#d97c55"],
    },
    [
      [
        "Majadito de charque",
        "Arroz con charque, huevo frito y plátano.",
        "Almuerzos completos",
        32,
        20,
        [C.arroz, C.carne, C.huevo, C.choclo],
        true,
      ],
      [
        "Pescado frito",
        "Sábalo frito con yuca y ensalada.",
        "Almuerzos completos",
        36,
        12,
        [C.salsa, C.papa, C.verde, C.limon],
      ],
      ["Sopa de plátano", "Sopa de plátano verde con carne.", "Sopas", 14, 15, [C.choclo, C.carne, C.verde]],
      ["Café yungueño", "Café de altura.", "Bebidas", 8, 30, [C.carne, C.mani]],
    ],
    { cupoPasesDia: 10 },
  ),
];

/** Cuántos pedidos de hoy tiene cada restaurante al iniciar la demo. */
const PEDIDOS_HOY: Record<string, number> = {
  "casa-illimani": 18,
  "olla-tere": 14,
  "verde-quinua": 9,
  "brasa-andina": 8,
  "rincon-chuquiago": 16,
  "bowl-altiplano": 7,
  "polleria-prado": 12,
  "sazon-yungueno": 5,
};

/** Recorre la mañana creando pedidos con las mismas reglas que usa la app. */
function simularManana(base: EstadoDemo): EstadoDemo {
  let estado = base;
  for (const r of base.restaurantes) {
    const total = PEDIDOS_HOY[r.id] ?? 6;
    const rnd = generador(hash(`${r.id}-hoy`));
    for (let i = 0; i < total; i++) {
      const minuto = 11 * 60 + Math.round((i / total) * 75) + rnd.entero(0, 3); // 11:00 a 12:18
      const quedan = total - i; // los últimos quedan más atrás en el flujo
      // Los pendientes llegaron hace poco, para que no estén ya vencidos.
      const m = quedan <= 2 ? 12 * 60 + 19 - quedan * 2 : minuto;
      const hora = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      estado = { ...estado, reloj: { ...estado.reloj, hora } };
      const r1 = pedidoEntrante(estado, r.id);
      if (!r1.ok) break;
      estado = r1.valor.estado;
      const id = r1.valor.pedido.id;
      if (quedan <= 2) continue; // pendientes
      if (rnd.siguiente() < 0.05) {
        estado = rechazarPedido(estado, id, "Sin gas en cocina");
        continue;
      }
      estado = aceptarPedido(estado, id).estado;
      if (quedan <= 5) continue; // en preparación
      estado = avanzarPedido(estado, id);
      if (quedan <= 7) continue; // listos
      estado = avanzarPedido(estado, id);
    }
  }
  return estado;
}

export function semilla(): EstadoDemo {
  const base: EstadoDemo = {
    version: VERSION_DATOS,
    reloj: { dia: 0, hora: "09:15" },
    usuarioId: "u-ana",
    restauranteActivoId: "casa-illimani",
    usuarios: [
      { id: "u-ana", nombre: "Ana Quispe", detalle: "Torre Ketal · Calle Yanacocha" },
      { id: "u-diego", nombre: "Diego Mamani", detalle: "Edificio Alianza · Centro" },
      { id: "u-lucia", nombre: "Lucía Vargas", detalle: "Calle Mercado" },
      { id: "u-marco", nombre: "Marco Choque", detalle: "Calle Comercio" },
      { id: "u-sofia", nombre: "Sofía Rojas", detalle: "Calle Ayacucho" },
      { id: "u-tomas", nombre: "Tomás Flores", detalle: "Calle Loayza" },
    ],
    restaurantes: RESTAURANTES.map((r) => ({ ...r, platos: r.platos.map((p) => ({ ...p })) })),
    pedidos: [],
    pases: [],
    pagos: [],
    comisiones: [],
    carrito: null,
    secuencia: 11,
  };
  const conPedidos = simularManana(base);
  return { ...conPedidos, reloj: { dia: 0, hora: "12:20" } };
}

export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  casera: "Casera",
  tipica: "Típica",
  vegetariana: "Vegetariana",
  parrilla: "Parrilla",
  pollo: "Pollo",
  saludable: "Saludable",
};
