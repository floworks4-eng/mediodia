// Proyección de ingresos de mediodía (2027–2030).
// Es un modelo de SUPUESTOS, no un dato: cada número sale de las variables de
// abajo para que el equipo pueda explicarlo y cambiarlo. Ver docs/07-pitch.md.

import { COMISION } from "./precios";

export const PRECIO_ALMUERZO_BS = 30;
export const DIAS_HABILES_ANIO = 240;

/** Mezcla de compras esperada: cuánto de lo vendido es suelto, pase semanal o mensual. */
export const MEZCLA = { suelto: 0.5, semanal: 0.35, mensual: 0.15 } as const;

/** Comisión promedio ponderada según la mezcla (10 %, 8 % y 6 %). */
export const COMISION_PROMEDIO =
  MEZCLA.suelto * COMISION.suelto + MEZCLA.semanal * COMISION.semanal + MEZCLA.mensual * COMISION.mensual;

/** Plan "Negocio Pro" para restaurantes (métricas avanzadas, varios locales), Bs por mes. */
export const PLAN_PRO_BS_MES = 99;

/** Convenios con empresas que pagan el almuerzo de su personal, Bs por empresa al mes. */
export const CONVENIO_EMPRESA_BS_MES = 1500;

export interface SupuestoAnio {
  anio: number;
  etapa: string;
  /** Restaurantes activos en promedio durante el año. */
  restaurantes: number;
  /** Almuerzos por restaurante por día que pasan por mediodía. */
  almuerzosDia: number;
  restaurantesPro: number;
  empresas: number;
  /** Costos del año: equipo, servidores, marketing y soporte (Bs). */
  costosBs: number;
}

export const SUPUESTOS: SupuestoAnio[] = [
  {
    anio: 2027,
    etapa: "Piloto en La Paz",
    restaurantes: 20,
    almuerzosDia: 12,
    restaurantesPro: 0,
    empresas: 0,
    costosBs: 240_000,
  },
  {
    anio: 2028,
    etapa: "La Paz completa",
    restaurantes: 80,
    almuerzosDia: 18,
    restaurantesPro: 40,
    empresas: 5,
    costosBs: 720_000,
  },
  {
    anio: 2029,
    etapa: "El Alto y Santa Cruz",
    restaurantes: 250,
    almuerzosDia: 20,
    restaurantesPro: 150,
    empresas: 20,
    costosBs: 2_200_000,
  },
  {
    anio: 2030,
    etapa: "Eje troncal de Bolivia",
    restaurantes: 600,
    almuerzosDia: 22,
    restaurantesPro: 400,
    empresas: 60,
    costosBs: 5_400_000,
  },
];

export interface AnioProyectado extends SupuestoAnio {
  almuerzos: number;
  ventasRestaurantesBs: number;
  comisionesBs: number;
  planProBs: number;
  conveniosBs: number;
  ingresosBs: number;
  resultadoBs: number;
}

const redondear = (n: number) => Math.round(n);

export function proyectar(supuestos: SupuestoAnio[] = SUPUESTOS): AnioProyectado[] {
  return supuestos.map((s) => {
    const almuerzos = s.restaurantes * s.almuerzosDia * DIAS_HABILES_ANIO;
    const ventasRestaurantesBs = almuerzos * PRECIO_ALMUERZO_BS;
    const comisionesBs = redondear(ventasRestaurantesBs * COMISION_PROMEDIO);
    const planProBs = s.restaurantesPro * PLAN_PRO_BS_MES * 12;
    const conveniosBs = s.empresas * CONVENIO_EMPRESA_BS_MES * 12;
    const ingresosBs = comisionesBs + planProBs + conveniosBs;
    return {
      ...s,
      almuerzos,
      ventasRestaurantesBs,
      comisionesBs,
      planProBs,
      conveniosBs,
      ingresosBs,
      resultadoBs: ingresosBs - s.costosBs,
    };
  });
}

/** Primer año en que los ingresos cubren los costos. */
export function anioDeEquilibrio(anios: AnioProyectado[] = proyectar()): number | null {
  return anios.find((a) => a.resultadoBs >= 0)?.anio ?? null;
}

/** Cuánto recibe el restaurante de un almuerzo de Bs 30 según quién lo vende. */
export function recibeRestaurante(precioBs: number, comision: number): number {
  return Math.round(precioBs * (1 - comision) * 100) / 100;
}

/** Días de venta al mes (240 días hábiles al año). */
export const DIAS_HABILES_MES = DIAS_HABILES_ANIO / 12;

/** Comisiones de apps de delivery en otros países de la región (ver DATO_COMISIONES). */
export const COMISION_APPS = { baja: 0.15, alta: 0.3 } as const;

/** Comisión mensual que paga un restaurante según cuántos almuerzos vende por una app. */
export function compararComisionMensual(almuerzosDia: number) {
  const ventasBs = almuerzosDia * PRECIO_ALMUERZO_BS * DIAS_HABILES_MES;
  const mediodiaBs = redondear(ventasBs * COMISION.suelto);
  const appBajaBs = redondear(ventasBs * COMISION_APPS.baja);
  const appAltaBs = redondear(ventasBs * COMISION_APPS.alta);
  return {
    ventasBs,
    mediodiaBs,
    appBajaBs,
    appAltaBs,
    ahorroFrenteBajaBs: appBajaBs - mediodiaBs,
    ahorroFrenteAltaBs: appAltaBs - mediodiaBs,
  };
}
