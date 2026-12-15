import type { DepartureStatus } from "./types";
import { assertNever } from "./utils";

export function getDepartureStatusLabel(value: DepartureStatus): string {
  switch (value.kind) {
    case "on-time":
      return "I tid";
    case "delayed":
      return `${value.delayMinutes} min försenad`;
    case "cancelled":
      return "Inställd";
    default:
      return assertNever(value);
  }
}

export function formatDepartureTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("sv-SE", {
    timeZone: "CET",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calculateDelayMinutes(
  scheduled: number,
  expected: number,
): number {
  const diff = expected - scheduled;
  return diff / 60000;
}
