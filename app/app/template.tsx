"use client";

import { useRef } from "react";
import { entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";

/** Transición entre pantallas: cada página entra subiendo con un leve desenfoque. */
export default function Plantilla({ children }: { children: React.ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOVIMIENTO_COMPLETO, () => {
      entrar(raiz.current, { y: 18, opacity: 0, duration: 0.6, ease: "expo.out" });
    });
  });
  return <div ref={raiz}>{children}</div>;
}
