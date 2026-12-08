"use client";

import { useRef, useState } from "react";
import { DIAS, type Dia } from "@/domain/tipos";
import { entrar, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./app.module.css";

const HORAS = ["09:15", "10:45", "12:30", "13:30"];

/**
 * Control del modo demo: reloj simulado, cambio de usuario y reinicio.
 * Permite mostrar en el Demo Day la hora límite y los dos roles sin esperar.
 */
export function DemoBarra() {
  const { estado, usuario, cambiarReloj, cambiarUsuario, reiniciar } = useDemo();
  const [abierto, setAbierto] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (abierto)
        entrar(panel.current, {
          y: 16,
          opacity: 0,
          scale: 0.96,
          transformOrigin: "0% 100%",
          duration: 0.4,
          ease: "back.out(1.8)",
        });
    },
    { dependencies: [abierto] },
  );

  return (
    <div className={styles.demo}>
      {abierto && (
        <div ref={panel} className={styles.demoPanel} role="dialog" aria-label="Controles de la demo">
          <p className={styles.demoTitulo}>Modo demo</p>

          <label className={styles.campo}>
            <span>Día</span>
            <select
              value={estado.reloj.dia}
              onChange={(e) => cambiarReloj(Number(e.target.value) as Dia, estado.reloj.hora)}
            >
              {DIAS.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.campo}>
            <span>Hora</span>
            <div className={styles.segmento}>
              {HORAS.map((h) => (
                <button
                  key={h}
                  className={h === estado.reloj.hora ? styles.segActivo : undefined}
                  onClick={() => cambiarReloj(estado.reloj.dia, h)}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <label className={styles.campo}>
            <span>Ver como</span>
            <select value={usuario.id} onChange={(e) => cambiarUsuario(e.target.value)}>
              <optgroup label="Oficinistas">
                {estado.usuarios
                  .filter((u) => u.rol === "oficinista")
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombre} · {u.detalle}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Restaurantes">
                {estado.usuarios
                  .filter((u) => u.rol === "restaurante")
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.detalle} ({u.nombre})
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>

          <button className="btn btn-borde btn-chico" onClick={reiniciar}>
            Reiniciar datos
          </button>
        </div>
      )}
      <button className={styles.demoBoton} onClick={() => setAbierto((a) => !a)} aria-expanded={abierto}>
        <span className={styles.demoPunto} />
        Demo · {DIAS[estado.reloj.dia]} <span className="num">{estado.reloj.hora}</span>
      </button>
    </div>
  );
}
