import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kindred — Bucket Lists & Milestones with Friends",
  description:
    "Share your annual goals and bucket list with close friends, discover overlaps, and reconnect to do life together.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#EED7C5] selection:text-[#26231F]">
        {children}
      </body>
    </html>
  );
}
