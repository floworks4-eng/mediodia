"use client";

import { useRef } from "react";
import { entrar, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./Avisos.module.css";

/** Avisos flotantes (toasts) que entran con un pequeño rebote. */
export function Avisos() {
  const { avisos, cerrarAviso } = useDemo();
  const raiz = useRef<HTMLDivElement>(null);
  const vistos = useRef(new Set<string>());

  useGSAP(
    () => {
      raiz.current?.querySelectorAll<HTMLElement>("[data-id]").forEach((el) => {
        const id = el.dataset.id!;
        if (vistos.current.has(id)) return;
        vistos.current.add(id);
        entrar(el, { y: 24, opacity: 0, scale: 0.96, duration: 0.6, ease: "back.out(1.7)" });
      });
    },
    { scope: raiz, dependencies: [avisos] },
  );

  return (
    <div ref={raiz} className={styles.pila} role="status" aria-live="polite">
      {avisos.map((a) => (
        <button
          key={a.id}
          data-id={a.id}
          className={`${styles.aviso} ${styles[a.tipo]}`}
          onClick={() => cerrarAviso(a.id)}
        >
          <span className={styles.punto} />
          {a.texto}
        </button>
      ))}
    </div>
  );
}
