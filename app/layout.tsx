import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LuClara | Pull up a chair",
  description:
    "LuClara reads a dating profile the way a wise big sister would, over coffee at her kitchen table.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
