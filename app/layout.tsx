import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Showing Day Planner | GTA Real Estate",
  description:
    "Weather-powered property showing recommendations for real estate agents across the Greater Toronto Area.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
