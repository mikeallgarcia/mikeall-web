import type { Metadata } from "next";
import { RootHtml } from "@/components/root-html";

export const metadata: Metadata = {
  title: "Mikeall García · Demo privado",
  robots: { index: false, follow: false },
};

export default function AccessLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml lang="es">{children}</RootHtml>;
}
