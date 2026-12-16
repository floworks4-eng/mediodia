"use client";

// Registro único de GSAP y sus plugins para toda la app.
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, Flip, MotionPathPlugin);

gsap.defaults({ ease: "expo.out", duration: 0.9 });

/** Curvas de la marca: entradas suaves, como el sol que sube. */
export const EASE = {
  entrada: "expo.out",
  suave: "power3.inOut",
  rebote: "back.out(1.6)",
} as const;

export const MOVIMIENTO_COMPLETO = "(prefers-reduced-motion: no-preference)";
export const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

export function reducirMovimiento() {
  return window.matchMedia(MOVIMIENTO_REDUCIDO).matches;
}

const NEUTRO: Record<string, number> = {
  x: 0,
  y: 0,
  xPercent: 0,
  yPercent: 0,
  opacity: 1,
  autoAlpha: 1,
  scale: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  scaleX: 1,
  scaleY: 1,
};

/**
 * Entrada con valores finales explícitos: aunque React vuelva a montar el
 * componente a mitad de la animación, el elemento siempre termina en su lugar.
 */
export function entrar(objetivos: gsap.TweenTarget, vars: gsap.TweenVars) {
  const desde: gsap.TweenVars = {};
  const hasta: gsap.TweenVars = { clearProps: "transform,opacity,visibility" };
  for (const [clave, valor] of Object.entries(vars)) {
    if (clave in NEUTRO) {
      desde[clave] = valor;
      hasta[clave] = NEUTRO[clave];
    } else {
      hasta[clave] = valor;
    }
  }
  return gsap.fromTo(objetivos, desde, hasta);
}

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };
