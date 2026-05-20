import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "./components/navbar";
import { Providers } from "./providers";

const satoshi = localFont({
  src: [
    {
      path: "./fonts/GeistVF.woff",
      weight: "400 900",
    },
  ],
  variable: "--font-display",
  display: "swap",
});

const mono = localFont({
  src: [
    {
      path: "./fonts/GeistMonoVF.woff",
      weight: "400 600",
    },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bytely — Shorten. Share. Track.",
  description:
    "A fast, elegant URL shortener with analytics, expiration, and password protection. Shorten any link in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${satoshi.variable} ${mono.variable} antialiased`}
      >
        <Providers>
          <Navbar />
          <main className="min-h-[calc(100vh-64px)]">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
