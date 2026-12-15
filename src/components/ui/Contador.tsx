"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Número que se anima hasta su nuevo valor cada vez que cambia. */
export function Contador({
  valor,
  formato = (n) => String(Math.round(n)),
  className,
}: {
  valor: number;
  formato?: (n: number) => string;
  className?: string;
}) {
  const el = useRef<HTMLSpanElement>(null);
  const actual = useRef(valor);

  useGSAP(
    () => {
      const obj = { v: actual.current };
      gsap.to(obj, {
        v: valor,
        duration: 0.8,
        ease: "power3.out",
        onUpdate: () => {
          actual.current = obj.v;
          if (el.current) el.current.textContent = formato(obj.v);
        },
      });
      if (actual.current !== valor) {
        gsap.fromTo(el.current, { y: -4 }, { y: 0, duration: 0.5, ease: "back.out(3)" });
      }
    },
    { dependencies: [valor] },
  );

  return (
    <span ref={el} className={`num ${className ?? ""}`}>
      {formato(valor)}
    </span>
  );
}
