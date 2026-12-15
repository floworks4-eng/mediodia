import type { Metadata } from "next";
import { ShellCliente } from "@/components/cliente/ShellCliente";

export const metadata: Metadata = { title: "Restaurantes cerca de ti" };

export default function LayoutCliente({ children }: { children: React.ReactNode }) {
  return <ShellCliente>{children}</ShellCliente>;
}
