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
    valor: 84.5,
    decimales: 1,
    sufijo: "%",
    titulo: "del empleo en Bolivia era informal en 2023",
    detalle: "La mayoría trabaja sin las herramientas de una empresa formal. Lo digital tiene que ser simple.",
    fuente: "ILOSTAT, Encuesta Continua de Empleo, 2023",
    url: "https://ilostat.ilo.org/data/country-profiles/?ref_area=BOL",
  },
  {
    id: "inflacion",
    valor: 20.4,
    decimales: 1,
    sufijo: "%",
    titulo: "de inflación acumulada en 2025",
    detalle: "Cuando los precios suben, saber de antemano cuánto costará el almuerzo vale más.",
    fuente: "INE, diciembre de 2025",
    url: "https://www.ine.gob.bo/index.php/el-indice-de-precios-al-consumidor-registro-una-variacion-positiva-en-diciembre-2025/",
  },
  {
    id: "almuerzo",
    valor: 40,
    prefijo: "+",
    sufijo: "%",
    titulo: "subieron algunos almuerzos en La Paz",
    detalle: "De Bs 25 a Bs 35 en el mercado Yungas, en pocos meses, por el costo de los insumos.",
    fuente: "Correo del Sur, junio de 2026",
    url: "https://correodelsur.com/economia/20260603/precios-de-alimentos-se-quintuplicaron-en-la-paz.html",
  },
  {
    id: "desperdicio",
    valor: 28,
    sufijo: "%",
    titulo: "del desperdicio mundial de alimentos sale de servicios de comida",
    detalle:
      "Restaurantes y comedores, entre ellos. En 2022 se desperdiciaron 1.050 millones de toneladas en total.",
    fuente: "PNUMA, Índice de Desperdicio de Alimentos 2024",
    url: "https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report",
  },
  {
    id: "qr",
    valor: 891,
    sufijo: " M",
    titulo: "pagos con QR en Bolivia en 2025",
    detalle: "Pagar con el celular ya es habitual: el almuerzo puede pedirse igual.",
    fuente: "Los Tiempos, 2026",
    url: "https://www.lostiempos.com/actualidad/economia/20260504/2025-se-duplico-uso-del-qr-paso-us-22547-millones-51293-millones",
  },
];

export const DATO_COMISIONES = {
  texto:
    "En cevicherías de Perú, las apps de reparto cobran entre 20 % y 30 % de la venta (en Bolivia no es público).",
  fuente: "Perú Retail",
  url: "https://www.peru-retail.com/el-70-de-cevicherias-contratan-repartidores-propios-por-altas-comisiones-en-apps-de-delivery/",
};

/** Planes mensuales publicados por sistemas para restaurantes en Bolivia (leídos el 13-dic-2026). */
export const SOFTWARE_RESTAURANTES = [
  { nombre: "Nexora", plan: "Básico, 1 sucursal", precioBs: 200, url: "https://www.nexorabolivia.com/" },
];
