import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "AquaFlow | Water Supply & Delivery", description: "Water delivery reservations and management" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
