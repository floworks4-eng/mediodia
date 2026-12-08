"use client";

import { use } from "react";
import { DetalleRestaurante } from "@/components/app/DetalleRestaurante";

export default function PaginaRestaurante({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <DetalleRestaurante id={id} />;
}
