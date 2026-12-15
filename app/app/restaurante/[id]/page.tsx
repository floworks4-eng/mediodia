"use client";

import { Suspense, use } from "react";
import { VistaRestaurante } from "@/components/cliente/VistaRestaurante";

export default function PaginaRestaurante({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense>
      <VistaRestaurante id={id} />
    </Suspense>
  );
}
