"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { Cierre } from "./Cierre";
import { ComoFunciona } from "./ComoFunciona";
import { Hero } from "./Hero";
import { Marquesina } from "./Marquesina";
import { Modelos } from "./Modelos";
import { NavLanding } from "./NavLanding";
import { Precarga } from "./Precarga";
import { Problema } from "./Problema";
import { Restaurantes } from "./Restaurantes";

export function Landing() {
  const [activo, setActivo] = useState(false);

  // Recalcula las posiciones de scroll cuando terminan de cargar las fuentes.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <Precarga alTerminar={() => setActivo(true)} />
      <NavLanding />
      <main>
        <Hero activo={activo} />
        <Marquesina />
        <Problema />
        <Modelos />
        <ComoFunciona />
        <Restaurantes />
        <Cierre />
      </main>
    </>
  );
}
