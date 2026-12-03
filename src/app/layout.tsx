import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniBox World",
  description:
    "Hauska oppimisseikkailu 6–9-vuotiaille: kasvatä robottieläintä Elämän metsässä. Ei kilpailua, ei mainoksia.",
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
