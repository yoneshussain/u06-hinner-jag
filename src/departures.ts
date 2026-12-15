import { isValidWalkingMinutes } from "./sites";
import type { CatchResult, DepartureStatus, DepartureTiming } from "./types";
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
    timeZone: "Europe/Stockholm",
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

export function calculateCatchResult(
  departure: DepartureTiming,
  walkingMinutes: number,
  currentTime: number,
): CatchResult {
  if (!isValidWalkingMinutes(walkingMinutes)) {
    throw new Error(
      "Gångtiden måste vara ett heltal mellan 0 och 120 minuter!",
    );
  }

  if (departure.status.kind === "cancelled") {
    return { kind: "cancelled" };
  }

  const margin =
    calculateDelayMinutes(currentTime, departure.expectedTime) - walkingMinutes;

  if (margin >= 2) {
    return { kind: "catch", marginMinutes: margin ? margin : 0 };
  }
  if (margin < 2 && margin >= 0) {
    return { kind: "rush", marginMinutes: margin ? margin : 0 };
  }

  return { kind: "miss", marginMinutes: margin ? margin : 0 };
}

export function getCatchResultLabel(catchResult: CatchResult): string {
  switch (catchResult.kind) {
    case "catch":
      return "Hinner";
    case "rush":
      return "Spring";
    case "miss":
      return "Missar";
    case "cancelled":
      return "Inställd";
    default:
      return assertNever(catchResult);
  }
}
