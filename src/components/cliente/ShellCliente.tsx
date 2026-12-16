"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Logotipo } from "@/components/marca/Logotipo";
import { DemoControl } from "@/components/ui/DemoControl";
import { Icono, type NombreIcono } from "@/components/ui/Icono";
import { gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { BarraCarrito } from "./BarraCarrito";
import { HojaCarrito } from "./HojaCarrito";
import styles from "./cliente.module.css";

const CarritoUI = createContext<{ abrir: () => void }>({ abrir: () => {} });
export const useCarritoUI = () => useContext(CarritoUI);

const PESTANAS: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/app", texto: "Inicio", icono: "inicio" },
  { href: "/app/pedidos", texto: "Pedidos", icono: "pedidos" },
  { href: "/app/pase", texto: "Mi pase", icono: "pase" },
];

/** Fondo de luces cálidas que se mueven muy despacio: le da al vidrio algo que refractar. */
function FondoVivo() {
  const raiz = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        gsap.utils.toArray<HTMLElement>("[data-luz]").forEach((luz, i) => {
          gsap.to(luz, {
            x: () => gsap.utils.random(-120, 120),
            y: () => gsap.utils.random(-80, 80),
            scale: () => gsap.utils.random(0.85, 1.2),
            duration: 14 + i * 3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            repeatRefresh: true,
          });
        });
      });
    },
    { scope: raiz },
  );
  return (
    <div ref={raiz} className={styles.fondo} aria-hidden="true">
      <span data-luz="" className={styles.luz1} />
      <span data-luz="" className={styles.luz2} />
      <span data-luz="" className={styles.luz3} />
    </div>
  );
}

/** Brillo especular: actualiza --mx/--my del vidrio que está bajo el puntero. */
function useBrillo() {
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".vidrio");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);
}

export function ShellCliente({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const { usuario, estado } = useDemo();
  const [hojaAbierta, setHojaAbierta] = useState(false);
  const barra = useRef<HTMLElement>(null);
  const indicador = useRef<HTMLSpanElement>(null);
  useBrillo();

  const activa = PESTANAS.reduce(
    (mejor, p) => (ruta === p.href || ruta.startsWith(`${p.href}/`) ? p : mejor),
    PESTANAS[0],
  );
  const activos = estado.pedidos.filter(
    (p) => p.usuarioId === usuario.id && ["pendiente", "confirmado", "listo"].includes(p.estado),
  ).length;

  // La píldora oscura se desliza hasta la pestaña activa.
  useLayoutEffect(() => {
    const el = barra.current?.querySelector<HTMLElement>(`[data-href="${activa.href}"]`);
    if (!el || !indicador.current) return;
    gsap.to(indicador.current, { x: el.offsetLeft, width: el.offsetWidth, duration: 0.6, ease: "expo.out" });
  }, [activa.href]);

  return (
    <CarritoUI.Provider value={{ abrir: () => setHojaAbierta(true) }}>
      <div className={styles.shell}>
        <FondoVivo />
        <header className={`${styles.cabecera} vidrio`}>
          <Link href="/" aria-label="mediodía, inicio">
            <Logotipo animacion="nav" />
          </Link>
          <span className={styles.ubicacion}>
            <Icono nombre="ubicacion" tamano={16} />
            {usuario.detalle}
          </span>
          <span className={styles.avatar} title={usuario.nombre}>
            {usuario.nombre.charAt(0)}
          </span>
        </header>

        <main className={styles.contenido}>{children}</main>

        <BarraCarrito alAbrir={() => setHojaAbierta(true)} />

        <nav ref={barra} className={`${styles.pestanas} vidrio`} aria-label="Principal">
          <span ref={indicador} className={styles.indicador} aria-hidden="true" />
          {PESTANAS.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              data-href={p.href}
              aria-label={p.texto}
              className={activa.href === p.href ? styles.pestanaActiva : undefined}
              aria-current={activa.href === p.href ? "page" : undefined}
            >
              <Icono nombre={p.icono} tamano={20} />
              <span>{p.texto}</span>
              {p.href === "/app/pedidos" && activos > 0 && <i className={styles.insignia}>{activos}</i>}
            </Link>
          ))}
        </nav>

        {hojaAbierta && <HojaCarrito alCerrar={() => setHojaAbierta(false)} />}
        <DemoControl modo="cliente" />
      </div>
    </CarritoUI.Provider>
  );
}
