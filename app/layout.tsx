import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/layout/Navbar";
import { ToastProvider } from "./components/ui/Toast";

export const metadata: Metadata = {
  title: "QueueLess — Sua fila anda antes mesmo de você chegar",
  description: "Transforme filas físicas em filas digitais. Clientes entram pelo QR Code e acompanham em tempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <ToastProvider>
          <Navbar />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
