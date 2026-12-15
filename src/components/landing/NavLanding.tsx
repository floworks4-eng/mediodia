"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Logotipo } from "@/components/marca/Logotipo";
import styles from "./landing.module.css";

/** Barra superior: se vuelve sólida al bajar y se esconde mientras lees; vuelve al subir. */
export function NavLanding() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(() => {
    const nav = raiz.current!;
    const mostrar = gsap.quickTo(nav, "yPercent", { duration: 0.45, ease: "power3.out" });
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (st) => {
        nav.classList.toggle(styles.navSolida, st.scroll() > 24);
        mostrar(st.direction === 1 && st.scroll() > 400 ? -110 : 0);
      },
    });
  });

  return (
    <header ref={raiz} className={styles.nav}>
      <div className={styles.navInterior}>
        <Link href="/" aria-label="mediodía, inicio">
          <Logotipo animacion="nav" />
        </Link>
        <nav className={styles.navLinks} aria-label="Secciones">
          <a href="#por-que">Por qué</a>
          <a href="#datos">Datos</a>
          <a href="#precios">Precios</a>
          <a href="#restaurantes">Restaurantes</a>
          <a href="#ingresos">Ingresos</a>
        </nav>
        <Link href="/app" className="btn btn-primario btn-chico">
          Abrir la app
        </Link>
      </div>
    </header>
  );
}
