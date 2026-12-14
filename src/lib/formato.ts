/** Formato de montos en bolivianos: 27.5 → "Bs 27,50"; 30 → "Bs 30". */
export function bs(monto: number): string {
  const entero = Number.isInteger(monto);
  const texto = monto.toLocaleString("es-BO", {
    minimumFractionDigits: entero ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `Bs ${texto}`;
}

export function nuevoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
