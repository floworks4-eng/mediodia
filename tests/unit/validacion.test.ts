import { describe, expect, it } from "vitest";
import { validarAccion, validarReloj } from "@/server/validacion";

describe("validación de entradas (T52)", () => {
  it("acepta una acción bien formada y descarta campos de más", () => {
    expect(validarAccion({ tipo: "saltar", paseId: "p1", dia: 2, extra: 1 })).toEqual({
      tipo: "saltar",
      paseId: "p1",
      dia: 2,
    });
  });

  it("rechaza tipos desconocidos, días fuera de la semana y cantidades inválidas", () => {
    expect(validarAccion({ tipo: "borrarTodo" })).toBeNull();
    expect(validarAccion({ tipo: "saltar", paseId: "p1", dia: 9 })).toBeNull();
    expect(
      validarAccion({
        tipo: "pedir",
        restauranteId: "r",
        lineas: [{ platoId: "p", cantidad: -1 }],
        modalidad: "entrega",
        hora: "12:30",
        pago: "qr",
        idempotencyKey: "k",
      }),
    ).toBeNull();
  });
});

describe("reloj de la demo (T60)", () => {
  it("acepta un día y hora de la semana y rechaza lo demás", () => {
    expect(validarReloj({ dia: 2, hora: "10:45" })).toEqual({ dia: 2, hora: "10:45" });
    expect(validarReloj({ dia: 7, hora: "10:45" })).toBeNull();
    expect(validarReloj({ dia: 1, hora: "25:00" })).toBeNull();
  });
});
