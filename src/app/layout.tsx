import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniBox World",
  description:
    "Hauska oppimisseikkailu 6–9-vuotiaille: rakenna robottikylä ja auta Elämän metsän olentoja. Ei kilpailua, ei mainoksia.",
  appleWebApp: { capable: true, title: "MiniBox", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#BDE6FF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fi">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
