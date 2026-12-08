import type { Metadata } from "next";
import { PanelRestaurante } from "@/components/app/PanelRestaurante";

export const metadata: Metadata = { title: "Panel del restaurante" };

export default function PaginaPanel() {
  return <PanelRestaurante />;
}
