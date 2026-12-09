import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sarvam AI Studio",
  description: "All-in-one AI Creative & Dev Studio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-slate-50 min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <footer className="py-6 text-center text-slate-500 border-t border-slate-900">
          <p>© 2026 Sarvam AI Studio. Powered by Sarvam AI.</p>
        </footer>
      </body>
    </html>
  );
}
