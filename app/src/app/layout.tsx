import type { Metadata } from "next";
import localFont from "next/font/local";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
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
const displaySans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display-sans",
  weight: ["400", "500", "600", "700", "800"],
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
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${editorialSerif.variable} ${displaySans.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
