import type { Metadata } from "next";
import { ShellNegocio } from "@/components/negocio/ShellNegocio";

export const metadata: Metadata = { title: { default: "Negocios", template: "%s · mediodía Negocios" } };

export default function LayoutNegocio({ children }: { children: React.ReactNode }) {
  return <ShellNegocio>{children}</ShellNegocio>;
}
