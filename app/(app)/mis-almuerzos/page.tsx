import type { Metadata } from "next";
import { MisAlmuerzos } from "@/components/app/MisAlmuerzos";

export const metadata: Metadata = { title: "Mis almuerzos" };

export default function PaginaMisAlmuerzos() {
  return <MisAlmuerzos />;
}
