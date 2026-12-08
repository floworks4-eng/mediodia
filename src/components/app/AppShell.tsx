"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logotipo } from "@/components/marca/Logotipo";
import { useDemo } from "@/store/demo";
import { DemoBarra } from "./DemoBarra";
import styles from "./app.module.css";

const ICONOS = {
  menus: "M4 6h16M4 12h16M4 18h10",
  almuerzos: "M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1zM4 9h16M9 4v5M15 4v5",
  panel: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z",
};

function Icono({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const { usuario } = useDemo();
  const enlaces = [
    { href: "/menus", texto: "Menús", icono: ICONOS.menus },
    { href: "/mis-almuerzos", texto: "Mis almuerzos", icono: ICONOS.almuerzos },
    { href: "/panel", texto: "Restaurante", icono: ICONOS.panel },
  ];
  const activo = (href: string) => ruta === href || ruta.startsWith(`${href}/`);

  return (
    <div className={styles.shell}>
      <header className={styles.cabecera}>
        <div className={styles.cabeceraInterior}>
          <Link href="/" aria-label="mediodía, volver al inicio">
            <Logotipo animacion="nav" />
          </Link>
          <nav className={styles.navEscritorio} aria-label="Principal">
            {enlaces.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                className={activo(e.href) ? styles.activo : undefined}
                aria-current={activo(e.href) ? "page" : undefined}
              >
                {e.texto}
              </Link>
            ))}
          </nav>
          <span className={styles.usuario} title={usuario.detalle}>
            <span className={styles.avatar}>{usuario.nombre.charAt(0)}</span>
            <span className={styles.usuarioNombre}>{usuario.nombre.split(" ")[0]}</span>
          </span>
        </div>
      </header>

      <main className={styles.contenido}>{children}</main>

      <nav className={styles.navMovil} aria-label="Principal">
        {enlaces.map((e) => (
          <Link
            key={e.href}
            href={e.href}
            className={activo(e.href) ? styles.activo : undefined}
            aria-current={activo(e.href) ? "page" : undefined}
          >
            <Icono d={e.icono} />
            <span>{e.texto}</span>
          </Link>
        ))}
      </nav>

      <DemoBarra />
    </div>
  );
}
