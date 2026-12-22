import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oceanic Sails · Panel Admin Pelabuhan",
  description:
    "Sistem manajemen pelabuhan perikanan, radar kapal, sinyal mercusuar apung, dan laporan tangkapan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F5F7FB] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
