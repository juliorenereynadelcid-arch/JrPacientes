import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Link from "next/link";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "EndoTrack - Gestión de Casos Endodónticos",
  description: "Sistema de gestión de casos clínicos de endodoncia para posgrado",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}>
        <nav className="bg-indigo-700 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="font-bold text-xl tracking-tight">
                EndoTrack
              </Link>
              <div className="flex space-x-1">
                <Link href="/" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-600 transition">
                  Inicio
                </Link>
                <Link href="/estudiantes" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-600 transition">
                  Estudiantes
                </Link>
                <Link href="/pacientes" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-600 transition">
                  Pacientes
                </Link>
                <Link href="/casos" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-600 transition">
                  Casos Clínicos
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
