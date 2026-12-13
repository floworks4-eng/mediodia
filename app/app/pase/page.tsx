import type { Metadata } from "next";
import { MiPase } from "@/components/cliente/MiPase";

export const metadata: Metadata = { title: "Mi pase" };

export default function PaginaPase() {
  return <MiPase />;
}
