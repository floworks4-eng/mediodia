import type { Metadata } from "next";
import { Carta } from "@/components/negocio/Carta";

export const metadata: Metadata = { title: "Carta y stock" };

export default function Pagina() {
  return <Carta />;
}
