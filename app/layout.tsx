import type { Metadata } from "next";
// Atkinson Hyperlegible: designed for low-vision readers; served from our own
// site, so no font requests go to Google.
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/400-italic.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/caveat/700.css"; // Big Sis's handwriting on the landing-page Post-it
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
