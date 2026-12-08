import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Avisos } from "@/components/ui/Avisos";
import { DemoProvider } from "@/store/demo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "mediodía · Tu almuerzo, asegurado", template: "%s · mediodía" },
  description:
    "Reserva el menú del día de restaurantes de La Paz: pedido del día, pase semanal o suscripción mensual. Sin filas y sin quedarte sin almuerzo.",
};

export const viewport: Viewport = {
  themeColor: "#FAFAF8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body>
        <DemoProvider>
          {children}
          <Avisos />
        </DemoProvider>
      </body>
    </html>
  );
}
