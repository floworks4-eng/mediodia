// Cifras del pitch con su fuente. Si una cifra cambia, se cambia aquí y en docs/07-pitch.md.

export interface Dato {
  id: string;
  valor: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
  titulo: string;
  detalle: string;
  fuente: string;
  url: string;
}

export const DATOS_REALIDAD: Dato[] = [
  {
    id: "informalidad",
    valor: 82.2,
    decimales: 1,
    sufijo: "%",
    titulo: "del empleo en Bolivia es informal",
    detalle:
      "El país con más informalidad de la región. Los comedores de barrio venden por WhatsApp, a mano y sin datos.",
    fuente: "OIT, 2025 (citado por eju.tv)",
    url: "https://eju.tv/?p=5051089",
  },
  {
    id: "inflacion",
    valor: 20.4,
    decimales: 1,
    sufijo: "%",
    titulo: "de inflación acumulada en 2025",
    detalle: "El almuerzo está entre los rubros que más empujan la inflación mensual.",
    fuente: "CERES Bolivia, 2026",
    url: "https://ceresbolivia.org/wp-content/uploads/2026/05/INFLACION-CANASTA-FAMILIAR-Y-CONFLICTIVIDAD-SOCIAL-EN-BOLIVIA-2026-CERES-PABLO-CUBA.pdf",
  },
  {
    id: "almuerzo",
    valor: 40,
    prefijo: "+",
    sufijo: "%",
    titulo: "subió el almuerzo popular en La Paz",
    detalle: "De Bs 25 a Bs 35 en el mercado Yungas, en pocos meses, por el costo de los insumos.",
    fuente: "Correo del Sur, junio de 2026",
    url: "https://correodelsur.com/economia/20260603/precios-de-alimentos-se-quintuplicaron-en-la-paz.html",
  },
  {
    id: "desperdicio",
    valor: 28,
    sufijo: "%",
    titulo: "de la comida desperdiciada sale de servicios de comida",
    detalle:
      "Restaurantes y comedores botan comida que cocinaron de más. En el mundo, 1.050 millones de toneladas en un año.",
    fuente: "PNUMA, Índice de Desperdicio de Alimentos 2024",
    url: "https://wedocs.unep.org/bitstream/handle/20.500.11822/45275/Food-Waste-Index-2024-key-messages_SP.pdf",
  },
  {
    id: "internet",
    valor: 11.13,
    decimales: 2,
    sufijo: " M",
    titulo: "líneas con internet móvil",
    detalle: "92,5 % de las líneas móviles del país ya navegan. Una app web llega sin instalar nada.",
    fuente: "ATT, Estado de las telecomunicaciones 2024",
    url: "https://www.att.gob.bo/sites/default/files/archivos_listados_pdf/2025-10-28/Estado%20de%20situacion%20de%20las%20telecomunicaciones%20en%20Bolivia%202024.pdf",
  },
  {
    id: "qr",
    valor: 891,
    sufijo: " M",
    titulo: "pagos con QR en Bolivia en 2025",
    detalle: "131 % más que en 2024. El paceño ya paga con el celular: el almuerzo puede pedirse igual.",
    fuente: "BCB y Asoban, 2026",
    url: "https://www.lostiempos.com/actualidad/economia/20260504/2025-se-duplico-uso-del-qr-paso-us-22547-millones-51293-millones",
  },
];

export const DATO_POBLACION = {
  valor: 1.64,
  texto: "millones de personas viven en La Paz y El Alto",
  fuente: "INE, Censo 2024 (conteo preliminar: 755.732 en La Paz y 885.035 en El Alto)",
  url: "https://eju.tv/?p=4315280",
};

export const DATO_MERCADO = {
  valor: 6.51,
  texto:
    "mil millones de dólares mueve la comida a domicilio en Latinoamérica (2025), con un crecimiento estimado de 9,8 % al año",
  fuente: "Informes de Expertos (estimación de consultora), 2025",
  url: "https://informesdeexpertos.com/informes/mercado-latinoamericano-de-comida-a-domicilio-online",
};

export const DATO_COMISIONES = {
  texto:
    "Las apps de delivery cobran entre 15 % y 30 % por pedido en otros países de la región (en Bolivia no es público).",
  fuente: "Perú Retail y guía de comisiones de PedidosYa (Argentina)",
  url: "https://www.peru-retail.com/el-70-de-cevicherias-contratan-repartidores-propios-por-altas-comisiones-en-apps-de-delivery/",
};

/** Planes mensuales publicados por sistemas para restaurantes en Bolivia (leídos el 13-dic-2026). */
export const SOFTWARE_RESTAURANTES = [
  { nombre: "Nexora", plan: "Básico, 1 sucursal", precioBs: 200, url: "https://www.nexorabolivia.com/" },
  { nombre: "PagosYa", plan: "RestauranteYa", precioBs: 329, url: "https://www.pagosya.com.bo/" },
];
