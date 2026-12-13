"use client";

import Link from "next/link";
import { useRef } from "react";
import { DATO_POBLACION } from "@/data/pitch";
import { EASE, gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import { Isotipo, SOL_CENTRO } from "@/components/marca/Isotipo";
import styles from "./pitch.module.css";

const DESDE = "11:58";
const HASTA = "12:00";

/**
 * Apertura del pitch: el reloj pasa de 11:58 a 12:00 dígito por dígito, el sol
 * sale detrás del título y, al bajar, sube y crece como si llegara al cénit.
 */
export function HeroPitch({ activo }: { activo: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!activo) return;
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const titulo = SplitText.create("[data-titulo]", { type: "words,chars", mask: "chars" });
        const tl = gsap.timeline({ defaults: { ease: EASE.entrada } });
        tl.from("[data-etiqueta]", { y: 14, opacity: 0, duration: 0.6 })
          .from("[data-reloj]", { y: 30, opacity: 0, duration: 0.8 }, "<0.1")
          .to(
            "[data-digito-desde]",
            { yPercent: -100, duration: 0.7, stagger: 0.12, ease: "power3.inOut" },
            "+=0.35",
          )
          .to(
            "[data-digito-hasta]",
            { yPercent: -100, duration: 0.7, stagger: 0.12, ease: "power3.inOut" },
            "<",
          )
          .from("[data-sol-grande]", { yPercent: 55, scale: 0.7, opacity: 0, duration: 1.6 }, "<0.1")
          .from(
            "[data-sol-grande] [data-rayo]",
            { drawSVG: "50% 50%", opacity: 0, stagger: 0.06, duration: 0.7 },
            "<0.5",
          )
          .from(titulo.chars, { yPercent: 110, stagger: 0.018, duration: 1 }, "<-0.3")
          .from(
            "[data-bajada] , [data-acciones] > *",
            { y: 20, opacity: 0, stagger: 0.08, duration: 0.8 },
            "-=0.6",
          )
          .from("[data-flecha]", { y: -10, opacity: 0, duration: 0.6 }, "-=0.3");

        gsap.to("[data-sol-grande] [data-rayos]", {
          rotation: 360,
          svgOrigin: SOL_CENTRO,
          duration: 60,
          ease: "none",
          repeat: -1,
        });
        gsap.to("[data-flecha]", {
          y: 8,
          duration: 1.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 3,
        });
        gsap.to("[data-halo]", {
          scale: 1.08,
          opacity: 0.55,
          duration: 3,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        // Al bajar, el sol sube y crece; el texto se va.
        const st = { trigger: raiz.current, start: "top top", end: "bottom top", scrub: 0.8 };
        gsap.to("[data-sol-grande]", { yPercent: -45, rotation: 20, ease: "none", scrollTrigger: st });
        gsap.to("[data-contenido]", {
          yPercent: -25,
          opacity: 0,
          ease: "none",
          scrollTrigger: { ...st, end: "70% top" },
        });
        return () => titulo.revert();
      });
    },
    { scope: raiz, dependencies: [activo] },
  );

  return (
    <section ref={raiz} className={styles.hero}>
      <div data-halo="" className={styles.halo} aria-hidden="true" />
      <div data-sol-grande="" className={styles.solGrande} aria-hidden="true">
        <Isotipo tamano="100%" />
      </div>

      <div data-contenido="" className={styles.heroContenido}>
        <p data-etiqueta="" className={styles.etiqueta}>
          Elevator pitch · La Paz, Bolivia
        </p>
        <div data-reloj="" className={styles.reloj} aria-label="Son las 12:00">
          {DESDE.split("").map((c, i) => (
            <span key={i} className={styles.digito} aria-hidden="true">
              <span data-digito-desde={c !== HASTA[i] ? "" : undefined}>{c}</span>
              <span data-digito-hasta={c !== HASTA[i] ? "" : undefined} className={styles.digitoSiguiente}>
                {HASTA[i]}
              </span>
            </span>
          ))}
        </div>
        <h1 data-titulo="" className={styles.heroTitulo}>
          Es mediodía en La&nbsp;Paz.
        </h1>
        <p data-bajada="" className={styles.heroBajada}>
          {DATO_POBLACION.valor.toLocaleString("es-BO")} millones de personas se hacen la misma pregunta:{" "}
          <strong>¿dónde almuerzo hoy?</strong> mediodía asegura ese almuerzo y la venta del restaurante que
          lo cocina.
        </p>
        <div data-acciones="" className={styles.acciones}>
          <a href="#por-que" className="btn btn-primario">
            Ver el pitch
          </a>
          <Link href="/app" className="btn btn-borde">
            Probar la demo
          </Link>
        </div>
      </div>
      <span data-flecha="" className={styles.flecha} aria-hidden="true">
        ↓
      </span>
    </section>
  );
}
