import { describe, expect, it } from "vitest";
import { validarAccion } from "@/server/validacion";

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
