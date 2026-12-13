import type { Metadata } from "next";
import { Clientes } from "@/components/negocio/Clientes";

export const metadata: Metadata = { title: "Clientes y pases" };

export default function Pagina() {
  return <Clientes />;
}
