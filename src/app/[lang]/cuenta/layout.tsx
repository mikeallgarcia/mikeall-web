import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { currentClient } from "@/lib/clients/data";

// Las fechas del demo son relativas a hoy: se calculan en cada visita.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const client = await currentClient();
  return <AccountShell clientName={client.name}>{children}</AccountShell>;
}
