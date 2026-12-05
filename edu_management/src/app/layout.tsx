import type { Metadata } from "next";
import AppProvider from "@/store/provider";
import { PRODUCT_NAME } from "@/lib/branding";
import "./globals.css";
export const metadata: Metadata = {
  title: PRODUCT_NAME,
  description:
    "Connected school management for academics, administration, finance and families.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
