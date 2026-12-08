import type { Metadata } from "next";
import { Catalogo } from "@/components/app/Catalogo";

export const metadata: Metadata = { title: "Menús de hoy" };

export default function PaginaMenus() {
  return <Catalogo />;
}
