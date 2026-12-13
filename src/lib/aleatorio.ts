/** Generador pseudoaleatorio con semilla (mulberry32): mismos datos en cada recarga. */
export function generador(semilla: number) {
  let a = semilla >>> 0;
  const siguiente = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    siguiente,
    entero: (min: number, max: number) => Math.floor(siguiente() * (max - min + 1)) + min,
    elegir: <T>(lista: readonly T[]): T => lista[Math.floor(siguiente() * lista.length)],
  };
}

/** Convierte un texto en número (para usar ids como semilla). */
export function hash(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}
