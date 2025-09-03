import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from '@/components/ToastProvider';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "To‑Do List | Organização Simples",
  description: "Gerencie suas tarefas com autenticação, filtros e edição inline.",
  icons: [{ rel: 'icon', url: '/favicon.ico' }]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ToastProvider>
          <div className="min-h-screen w-full flex flex-col">
            <main className="flex-1 w-full mx-auto max-w-4xl px-5 py-12 sm:py-16">
              {children}
            </main>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
