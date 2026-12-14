import type { Metadata } from "next";
import { MisPedidos } from "@/components/cliente/MisPedidos";

export const metadata: Metadata = { title: "Tus pedidos" };

export default function PaginaPedidos() {
  return <MisPedidos />;
}
