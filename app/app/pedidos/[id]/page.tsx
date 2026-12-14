"use client";

import { Suspense, use } from "react";
import { Seguimiento } from "@/components/cliente/Seguimiento";

export default function PaginaSeguimiento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense>
      <Seguimiento id={id} />
    </Suspense>
  );
}
