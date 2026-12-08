import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // El indicador de desarrollo tapa el control del modo demo.
  devIndicators: false,
  // No generar archivos de ayuda para asistentes en el repositorio.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
