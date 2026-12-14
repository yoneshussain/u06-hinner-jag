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
