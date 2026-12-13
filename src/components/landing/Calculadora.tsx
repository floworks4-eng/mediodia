"use client";

import { useState } from "react";
import { Contador } from "@/components/ui/Contador";
import { DATO_COMISIONES } from "@/data/pitch";
import { COMISION_APPS, compararComisionMensual, PRECIO_ALMUERZO_BS } from "@/domain/proyeccion";
import { COMISION } from "@/domain/precios";
import { bs } from "@/lib/formato";
import styles from "./landing.module.css";

const pct = (n: number) => `${Math.round(n * 100)} %`;
const entero = (n: number) => bs(Math.round(n));

/** El restaurante mueve el control con sus propios números y ve cuánto paga de comisión al mes. */
export function Calculadora() {
  const [almuerzos, setAlmuerzos] = useState(20);
  const c = compararComisionMensual(almuerzos);
  const filas = [
    { quien: `App de delivery (${pct(COMISION_APPS.alta)})`, monto: c.appAltaBs, nuestra: false },
    { quien: `App de delivery (${pct(COMISION_APPS.baja)})`, monto: c.appBajaBs, nuestra: false },
    { quien: `mediodía (${pct(COMISION.suelto)})`, monto: c.mediodiaBs, nuestra: true },
  ];

  return (
    <div className={styles.calculadora}>
      <h4>Calcula con tus números</h4>
      <label className={styles.deslizador}>
        <span>
          Almuerzos al día que vendes por app: <strong className="num">{almuerzos}</strong>
        </span>
        <input
          type="range"
          min={5}
          max={80}
          step={5}
          value={almuerzos}
          onChange={(e) => setAlmuerzos(Number(e.target.value))}
        />
      </label>

      <ul className={styles.comisiones}>
        {filas.map((f) => (
          <li key={f.quien} className={f.nuestra ? styles.comisionNuestra : undefined}>
            <span>{f.quien}</span>
            <span className={styles.comisionPista}>
              <span style={{ transform: `scaleX(${f.monto / c.appAltaBs})` }} />
            </span>
            <Contador valor={f.monto} formato={entero} />
          </li>
        ))}
      </ul>

      <p className={styles.ahorro}>
        Te quedas con <Contador valor={c.ahorroFrenteBajaBs} formato={entero} /> a{" "}
        <Contador valor={c.ahorroFrenteAltaBs} formato={entero} /> más al mes.
      </p>
      <p className={styles.notaCalculo}>
        Comisión mensual con almuerzos de {bs(PRECIO_ALMUERZO_BS)} y 20 días de venta.{" "}
        <a href={DATO_COMISIONES.url} target="_blank" rel="noreferrer">
          Comisiones de apps en la región
        </a>
        ; en Bolivia no son públicas.
      </p>
    </div>
  );
}
