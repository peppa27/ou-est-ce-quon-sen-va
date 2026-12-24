import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Où est-ce qu'on s'en va ?",
  description: "Un jeu d'ambiance où il faut faire deviner des lieux sans les nommer."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr-CA"><body>{children}</body></html>;
}