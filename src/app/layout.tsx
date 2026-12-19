import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creators — Book 1:1 calls with your favourite creators",
  description:
    "A creator booking platform: set up your page, share your link, and take paid 1:1 video calls from fans and brands.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
