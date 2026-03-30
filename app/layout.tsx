import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Base Score | On-Chain Reputation",
  description:
    "Your Farcaster + Base chain reputation score. Check in daily, build your streak, mint your score.",
  openGraph: {
    title: "Base Score",
    description: "On-Chain Reputation Score on Base",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0B0F",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
