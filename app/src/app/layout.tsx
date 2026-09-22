import type { Metadata } from "next";
import localFont from "next/font/local";
import { Fraunces } from "next/font/google";
import "./globals.css";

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
const editorialSerif = Fraunces({
  subsets: ["latin"],
  variable: "--font-editorial-serif",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Bookora",
  description: "Booking, made effortless.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${editorialSerif.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
