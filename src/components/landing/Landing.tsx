"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { Cierre } from "./Cierre";
import { ComoFunciona } from "./ComoFunciona";
import { DosLados } from "./DosLados";
import { HeroPitch } from "./HeroPitch";
import { Ingresos } from "./Ingresos";
import { Marquesina } from "./Marquesina";
import { Modelos } from "./Modelos";
import { NavLanding } from "./NavLanding";
import { Precarga } from "./Precarga";
import { PorQueMediodia } from "./PorQueMediodia";
import { Precios } from "./Precios";
import { Realidad } from "./Realidad";
import { Restaurantes } from "./Restaurantes";

export function Landing() {
  const [activo, setActivo] = useState(false);

  // Recalcula las posiciones de scroll cuando terminan de cargar las fuentes.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  // El hero crea sus animaciones de scroll al terminar la precarga, después que las demás
  // secciones: se reordenan por posición y se recalculan para que ningún disparador quede desfasado.
  useEffect(() => {
    if (!activo) return;
    const id = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [activo]);

  return (
    <>
      <Precarga alTerminar={() => setActivo(true)} />
      <NavLanding />
      <main>
        <HeroPitch activo={activo} />
        <Marquesina />
        <PorQueMediodia />
        <Realidad />
        <DosLados />
        <ComoFunciona />
        <Precios />
        <Modelos />
        <Restaurantes />
        <Ingresos />
        <Cierre />
      </main>
    </>
  );
}
