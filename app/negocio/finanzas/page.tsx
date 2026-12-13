import type { Metadata } from "next";
import { Finanzas } from "@/components/negocio/Finanzas";

export const metadata: Metadata = { title: "Finanzas" };

export default function Pagina() {
  return <Finanzas />;
}
