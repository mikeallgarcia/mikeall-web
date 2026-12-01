import "server-only";
import { sessions } from "@/lib/demo/seed";

/** Capa de datos de sesiones (módulo Scheduling). */
export async function listSessions() {
  return [...sessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function sessionsForClient(clientId: string) {
  return (await listSessions()).filter((s) => s.clientId === clientId);
}

/** Horas ocupadas (retenidas o confirmadas) para pintar el calendario público sin datos de clientes. */
export async function busySlots() {
  return sessions
    .filter((s) => s.status === "held" || s.status === "confirmed")
    .map((s) => ({ startsAt: s.startsAt, hours: s.hours }));
}
