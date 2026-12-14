import type { Metadata } from "next";
import { TableroPedidos } from "@/components/negocio/TableroPedidos";

export const metadata: Metadata = { title: "Pedidos" };

export default function Pagina() {
  return <TableroPedidos />;
}
