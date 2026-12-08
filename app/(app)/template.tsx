"use client";

import { useRef } from "react";
import { gsap, MOVIMIENTO_COMPLETO, useGSAP, entrar } from "@/lib/gsap";

/** Transición entre pantallas de la app: cada página entra subiendo suavemente. */
export default function Plantilla({ children }: { children: React.ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOVIMIENTO_COMPLETO, () => {
      entrar(raiz.current, { y: 24, opacity: 0, duration: 0.7, ease: "expo.out" });
    });
  });
  return <div ref={raiz}>{children}</div>;
}
