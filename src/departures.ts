import type { Departure } from "./types";
import { assertNever } from "./utils";

export function getDepartureStatusLabel(value: Departure): string {
  switch (value.status.kind) {
    case "on-time":
      return "I tid";
    case "delayed":
      return `${value.status.delayMinutes} min försenad`;
    case "cancelled":
      return "Inställd";
    default:
      return assertNever(value.status);
  }
}

export function formatDepartureTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("sv-SE", {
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
