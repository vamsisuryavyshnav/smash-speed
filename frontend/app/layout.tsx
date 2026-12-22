import type { Metadata } from "next";
import Image from "next/image";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Smash Speed — Every smash has a number",
  description:
    "Badminton smash-speed analysis web application powered by computer vision, trajectory tracking, and verifiable court calibration.",
  keywords: [
    "badminton",
    "smash speed",
    "computer vision",
    "shuttlecock tracking",
    "sports analytics",
    "history of badminton",
    "badminton records",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/shuttlecock.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen text-nearblack selection:bg-brand-100 selection:text-brand-900 relative bg-[#FAF9F6]">
        {/* Clean, Light Page Background */}
        <div className="fixed inset-0 -z-50 pointer-events-none select-none bg-[#FAF9F6]" aria-hidden="true" />

        <SmoothScroll>
          <Navbar />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
