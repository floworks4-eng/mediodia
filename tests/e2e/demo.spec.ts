// Recorrido de la demo en un celular de 360 px (T61), con los datos del navegador.

import { expect, test, type Page } from "@playwright/test";

/** El botón puede estar animándose: se espera a que responda. */
const tocar = (page: Page, nombre: string | RegExp) =>
  page.getByRole("button", { name: nombre }).first().click();

/** Abre una pantalla y espera a que cargue sus datos: antes de eso los clics se pierden. */
const abrir = (page: Page, ruta: string) => page.goto(ruta, { waitUntil: "networkidle" });

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("pedir, aceptar y entregar; contratar, saltar y reprogramar", async ({ page }) => {
  // Pedido suelto del oficinista.
  await abrir(page, "/app/restaurante/casa-illimani");
  await tocar(page, "Agregar Silpancho completo");
  await tocar(page, /Ver tu pedido/);
  await tocar(page, /Confirmar pedido/);
  await expect(page).toHaveURL(/\/app\/pedidos\//);

  // El restaurante lo acepta.
  await abrir(page, "/negocio/pedidos");
  const pendientes = await page.getByRole("button", { name: "Aceptar" }).count();
  expect(pendientes).toBeGreaterThan(0);
  await tocar(page, "Aceptar");
  await expect(page.getByRole("button", { name: "Aceptar" })).toHaveCount(pendientes - 1);

  // Pase semanal: saltar el miércoles y pasarlo al jueves.
  await abrir(page, "/app/restaurante/casa-illimani");
  await page.getByRole("tab", { name: "Pase semanal" }).click();
  await tocar(page, /Contratar por/);
  await expect(page.getByRole("heading", { name: "Tu semana está asegurada" })).toBeVisible();
  await abrir(page, "/app/pase");
  const miercoles = page.locator("article[data-dia]").nth(2);
  await miercoles.getByRole("button", { name: "Saltar este día" }).click();
  await miercoles.getByRole("combobox").selectOption("3");
  await expect(miercoles).toContainText("Pasó al Jueves");

  // Sin desplazamiento horizontal en 360 px (CA-19).
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

  // El restaurante ve cuánto cocinar y entrega el almuerzo del pase.
  await abrir(page, "/negocio");
  await expect(page.getByRole("list", { name: "Porciones por cocinar, por plato" })).toBeVisible();
  await abrir(page, "/negocio/clientes");
  await tocar(page, "Entregar hoy");
  await expect(page.getByText("Entregado hoy")).toBeVisible();
});
