"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Logotipo } from "@/components/marca/Logotipo";
import { DemoControl } from "@/components/ui/DemoControl";
import { Icono, type NombreIcono } from "@/components/ui/Icono";
import { buscarRestaurante } from "@/domain/operaciones";
import { DIAS } from "@/domain/tipos";
import { gsap, reducirMovimiento, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./negocio.module.css";

const SECCIONES: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/negocio", texto: "Resumen", icono: "resumen" },
  { href: "/negocio/pedidos", texto: "Pedidos", icono: "pedidos" },
  { href: "/negocio/carta", texto: "Carta y stock", icono: "carta" },
  { href: "/negocio/clientes", texto: "Clientes y pases", icono: "clientes" },
  { href: "/negocio/finanzas", texto: "Finanzas", icono: "finanzas" },
];

export function ShellNegocio({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const demo = useDemo();
  const { estado } = demo;
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const pendientes = estado.pedidos.filter((p) => p.restauranteId === r.id && p.estado === "pendiente");
  const anteriores = useRef<Set<string> | null>(null);
  const campana = useRef<HTMLAnchorElement>(null);
  const activa = SECCIONES.reduce(
    (m, s) => (ruta === s.href || ruta.startsWith(`${s.href}/`) ? s : m),
    SECCIONES[0],
  );

  // Aviso cuando entra un pedido nuevo (también desde la app del cliente en otra pestaña).
  const { avisar, listo } = demo;
  useEffect(() => {
    // Hasta cargar lo guardado en el navegador no se compara (si no, todo parecería nuevo).
    if (!listo) return;
    const ids = new Set(pendientes.map((p) => p.id));
    if (anteriores.current) {
      const nuevos = pendientes.filter((p) => !anteriores.current!.has(p.id) && p.usuarioId !== "simulado");
      nuevos.forEach((p) => avisar(`Nuevo pedido ${p.codigo} de ${p.clienteNombre}`));
    }
    anteriores.current = ids;
  }, [pendientes, avisar, listo]);

  useGSAP(
    () => {
      if (reducirMovimiento()) return;
      if (pendientes.length === 0 || !campana.current) return;
      gsap.fromTo(
        campana.current,
        { rotation: -18 },
        { rotation: 0, duration: 1, ease: "elastic.out(1.2, 0.3)" },
      );
    },
    { dependencies: [pendientes.length] },
  );

  return (
    <div className={styles.shell}>
      <aside className={styles.lateral}>
        <Link href="/" className={styles.lateralLogo}>
          <Logotipo tono="oscuro" animacion="nav" />
          <span className={styles.paraNegocios}>Negocios</span>
        </Link>

        <label className={styles.selectorRestaurante}>
          <span
            className={styles.inicial}
            style={{ background: `linear-gradient(135deg, ${r.colores[0]}, ${r.colores[1]})` }}
          >
            {r.nombre.charAt(0)}
          </span>
          <span className={styles.selectorTexto}>
            <small>Tu restaurante</small>
            <select
              value={r.id}
              onChange={(e) => demo.cambiarRestauranteActivo(e.target.value)}
              aria-label="Restaurante"
            >
              {estado.restaurantes.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nombre}
                </option>
              ))}
            </select>
          </span>
        </label>

        <nav className={styles.navLateral} aria-label="Secciones del negocio">
          {SECCIONES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className={activa.href === s.href ? styles.navActivo : undefined}
              aria-current={activa.href === s.href ? "page" : undefined}
            >
              <Icono nombre={s.icono} />
              <span>{s.texto}</span>
              {s.href === "/negocio/pedidos" && pendientes.length > 0 && (
                <i className={styles.insignia}>{pendientes.length}</i>
              )}
            </Link>
          ))}
        </nav>

        <div className={styles.lateralPie}>
          <button
            className={styles.interruptorAbierto}
            onClick={demo.alternarAbierto}
            aria-pressed={r.abierto}
          >
            <span className={r.abierto ? styles.puntoAbierto : styles.puntoCerrado} />
            {r.abierto ? "Recibiendo pedidos" : "Pedidos en pausa"}
          </button>
          <Link href="/app" className={styles.enlaceCliente}>
            Ver la app de clientes <Icono nombre="flecha" tamano={16} />
          </Link>
        </div>
      </aside>

      <div className={styles.principal}>
        <header className={styles.barraSuperior}>
          <div>
            <p className={styles.fecha}>
              {DIAS[estado.reloj.dia]} · <span className="num">{estado.reloj.hora}</span>
            </p>
            <h1 className={styles.tituloPantalla}>{activa.texto}</h1>
          </div>
          <div className={styles.accionesSuperior}>
            <button className={`btn btn-borde btn-chico ${styles.simular}`} onClick={demo.simularPedido}>
              <Icono nombre="rayo" tamano={16} /> Simular pedido
            </button>
            <Link
              ref={campana}
              href="/negocio/pedidos"
              className={styles.campana}
              aria-label={`${pendientes.length} pedidos nuevos`}
            >
              <Icono nombre="campana" />
              {pendientes.length > 0 && <i className={styles.insigniaCampana}>{pendientes.length}</i>}
            </Link>
          </div>
        </header>
        <main className={styles.contenido}>{children}</main>
      </div>

      <nav className={styles.navMovil} aria-label="Secciones del negocio">
        {SECCIONES.map((s) => (
          <Link key={s.href} href={s.href} className={activa.href === s.href ? styles.navActivo : undefined}>
            <Icono nombre={s.icono} />
            {s.href === "/negocio/pedidos" && pendientes.length > 0 && (
              <i className={styles.insignia}>{pendientes.length}</i>
            )}
          </Link>
        ))}
      </nav>
      <DemoControl modo="negocio" />
    </div>
  );
}
