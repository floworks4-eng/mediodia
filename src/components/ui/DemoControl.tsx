"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DIAS, type Dia } from "@/domain/tipos";
import { entrar, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./DemoControl.module.css";

const HORAS = ["09:15", "10:45", "12:20", "13:30"];

/**
 * Control del modo demo: reloj simulado, usuario, restaurante y reinicio.
 * Sirve para mostrar en el Demo Day la hora límite y los dos lados del sistema.
 */
export function DemoControl({ modo }: { modo: "cliente" | "negocio" }) {
  const demo = useDemo();
  const { estado, usuario } = demo;
  const [abierto, setAbierto] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (abierto)
        entrar(panel.current, { y: 16, opacity: 0, scale: 0.96, duration: 0.45, ease: "back.out(1.8)" });
    },
    { dependencies: [abierto] },
  );

  return (
    <div className={`${styles.demo} ${modo === "negocio" ? styles.negocio : ""}`}>
      {abierto && (
        <div ref={panel} className={styles.panel} role="dialog" aria-label="Controles de la demo">
          <p className={styles.titulo}>
            Modo demo · datos {demo.conBase ? "en la base" : "en este navegador"}
          </p>

          <label className={styles.campo}>
            <span>Día</span>
            <select
              value={estado.reloj.dia}
              onChange={(e) => demo.cambiarReloj(Number(e.target.value) as Dia, estado.reloj.hora)}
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
                  className={h === estado.reloj.hora ? styles.activo : undefined}
                  onClick={() => demo.cambiarReloj(estado.reloj.dia, h)}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {modo === "cliente" ? (
            <label className={styles.campo}>
              <span>Oficinista</span>
              <select value={usuario.id} onChange={(e) => demo.cambiarUsuario(e.target.value)}>
                {estado.usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre} · {u.detalle}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label className={styles.campo}>
                <span>Restaurante</span>
                <select
                  value={estado.restauranteActivoId}
                  onChange={(e) => demo.cambiarRestauranteActivo(e.target.value)}
                >
                  {estado.restaurantes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <button className="btn btn-sol btn-chico" onClick={demo.simularPedido}>
                Simular pedido entrante
              </button>
            </>
          )}

          <div className={styles.acciones}>
            <Link href={modo === "cliente" ? "/negocio" : "/app"} className="btn btn-borde btn-chico">
              {modo === "cliente" ? "Ver como restaurante" : "Ver como cliente"}
            </Link>
            <button className="btn btn-borde btn-chico" onClick={demo.reiniciar}>
              Reiniciar
            </button>
          </div>
        </div>
      )}
      <button className={styles.boton} onClick={() => setAbierto((a) => !a)} aria-expanded={abierto}>
        <span className={styles.punto} />
        Demo · {DIAS[estado.reloj.dia].slice(0, 3)} <span className="num">{estado.reloj.hora}</span>
      </button>
    </div>
  );
}
