"use client";

import Link from "next/link";
import { useRef } from "react";
import { EASE, gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import { Isotipo } from "@/components/marca/Isotipo";
import styles from "./landing.module.css";

export function Hero({ activo }: { activo: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  // Entrada: título por letras, el sol dibuja sus rayos y las tarjetas flotan.
  useGSAP(
    () => {
      if (!activo) return;
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const titulo = SplitText.create("[data-titulo]", { type: "lines,words,chars", mask: "lines" });
        const tl = gsap.timeline({ defaults: { ease: EASE.entrada } });
        tl.from("[data-chip]", { y: 16, opacity: 0, duration: 0.6 })
          .from(titulo.chars, { yPercent: 110, duration: 1.1, stagger: 0.022 }, "<0.1")
          .from("[data-subrayado]", { scaleX: 0, duration: 0.9, ease: EASE.suave }, "-=0.5")
          .from(
            "[data-sub], [data-ctas] > *, [data-dato]",
            { y: 20, opacity: 0, stagger: 0.06, duration: 0.8 },
            "-=0.6",
          )
          .from("[data-hero-sol] [data-disco]", { scale: 0, duration: 1.3, ease: "elastic.out(1, 0.6)" }, 0.2)
          .from("[data-hero-sol] [data-contorno]", { drawSVG: "0%", duration: 1, ease: EASE.suave }, 0.4)
          .from(
            "[data-hero-sol] [data-rayo]",
            { drawSVG: "50% 50%", opacity: 0, stagger: 0.07, duration: 0.7 },
            0.5,
          )
          .from(
            "[data-tarjeta]",
            {
              y: 60,
              opacity: 0,
              scale: 0.9,
              rotate: (i) => [-8, 6, -4][i],
              stagger: 0.12,
              duration: 1.1,
              ease: EASE.rebote,
            },
            0.8,
          );

        gsap.to("[data-hero-sol] [data-rayos]", { rotation: 360, duration: 50, ease: "none", repeat: -1 });
        gsap.utils.toArray<HTMLElement>("[data-tarjeta]").forEach((t, i) => {
          gsap.to(t, {
            y: "+=12",
            duration: 2.4 + i * 0.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: 2 + i * 0.3,
          });
        });
        return () => titulo.revert();
      });
    },
    { scope: raiz, dependencies: [activo] },
  );

  // Scroll: el sol sube y crece; las tarjetas se separan a distinta velocidad (profundidad).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const st = { trigger: raiz.current, start: "top top", end: "bottom top", scrub: 0.8 };
        gsap.to("[data-hero-sol]", { yPercent: -28, scale: 1.18, ease: "none", scrollTrigger: st });
        gsap.utils.toArray<HTMLElement>("[data-capa]").forEach((el, i) => {
          gsap.to(el, { yPercent: -40 - i * 45, ease: "none", scrollTrigger: st });
        });
        gsap.to("[data-copy]", {
          y: -80,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { ...st, start: "30% top" },
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={styles.hero}>
      <div className={styles.heroCopy} data-copy="">
        <p data-chip="" className={styles.chip}>
          <span className={styles.chipPunto} /> La Paz · Menú del día
        </p>
        <h1 data-titulo="" className={styles.heroTitulo}>
          Tu almuerzo,{" "}
          <span className={styles.resaltado}>
            asegurado.
            <span data-subrayado="" className={styles.subrayado} aria-hidden="true" />
          </span>
        </h1>
        <p data-sub="" className={styles.heroSub}>
          Reserva el menú del día de tu restaurante de confianza. Paga por día, por semana o por mes, y
          olvídate de las filas y del <em>“ya se acabó”</em>.
        </p>
        <div data-ctas="" className={styles.ctas}>
          <Link href="/menus" className="btn btn-primario">
            Ver menús de hoy <span aria-hidden="true">→</span>
          </Link>
          <Link href="/panel" className="btn btn-borde">
            Soy restaurante
          </Link>
        </div>
        <ul className={styles.datos}>
          <li data-dato="">
            <strong className="num">Bs 27</strong> por almuerzo con pase semanal
          </li>
          <li data-dato="">
            <strong>0 filas</strong> a la hora de comer
          </li>
        </ul>
      </div>

      <div className={styles.heroVisual} aria-hidden="true">
        <div data-hero-sol="" className={styles.heroSol}>
          <Isotipo tamano="100%" />
        </div>
        <div data-capa="" className={`${styles.flotante} ${styles.f1}`}>
          <div data-tarjeta="" className={styles.tarjetaMini}>
            <span className="pastilla" data-estado="confirmado">
              Confirmado
            </span>
            <strong>Silpancho</strong>
            <small>Sabor de Casa · 12:30</small>
          </div>
        </div>
        <div data-capa="" className={`${styles.flotante} ${styles.f2}`}>
          <div data-tarjeta="" className={styles.tarjetaMini}>
            <small>Pique macho</small>
            <strong className="num">Quedan 3</strong>
            <span className={styles.barraMini}>
              <span style={{ width: "82%" }} />
            </span>
          </div>
        </div>
        <div data-capa="" className={`${styles.flotante} ${styles.f3}`}>
          <div data-tarjeta="" className={`${styles.tarjetaMini} ${styles.tarjetaOscura}`}>
            <small>Pase semanal</small>
            <span className={styles.semanaMini}>
              {["L", "M", "M", "J", "V"].map((d, i) => (
                <span key={i} data-lleno={i < 3}>
                  {d}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
