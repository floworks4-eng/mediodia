"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { Cierre } from "./Cierre";
import { ComoFunciona } from "./ComoFunciona";
import { DosLados } from "./DosLados";
import { HeroPitch } from "./HeroPitch";
import { Ingresos } from "./Ingresos";
import { Modelos } from "./Modelos";
import { NavLanding } from "./NavLanding";
import { Precarga } from "./Precarga";
import { PorQueMediodia } from "./PorQueMediodia";
import { Precios } from "./Precios";
import { Realidad } from "./Realidad";
import { Restaurantes } from "./Restaurantes";
import styles from "./landing.module.css";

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
      <main className={styles.principal}>
        {/* Orden del pitch: gancho, problema, solución, negocio y cierre (docs/07-pitch.md). */}
        <HeroPitch activo={activo} />
        <PorQueMediodia />
        <Realidad />
        <DosLados />
        <ComoFunciona />
        <Modelos />
        <Precios />
        <Restaurantes />
        <Ingresos />
        <Cierre />
      </main>
    </>
  );
}
