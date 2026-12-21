import { isValidWalkingMinutes } from "./sites";
import type {
  CatchResult,
  Departure,
  DepartureStatus,
  DepartureTiming,
  DepartureWithCatch,
} from "./types";
import { assertNever } from "./utils";

export function getDepartureStatusLabel(value: DepartureStatus): string {
  switch (value.kind) {
    case "on-time":
      return "I tid";
    case "delayed":
      return `${Math.ceil(value.delayMinutes)} min försenad`;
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
    throw new Error("Ange en gångtid i hela minuter, mellan 0 och 120.");
  }

  if (departure.status.kind === "cancelled") {
    return { kind: "cancelled" };
  }

  const margin =
    calculateDelayMinutes(currentTime, departure.expectedTime) - walkingMinutes;

  if (margin >= 2) {
    return { kind: "catch", marginMinutes: margin };
  }
  if (margin < 2 && margin >= 0) {
    return { kind: "rush", marginMinutes: margin };
  }

  return { kind: "miss", marginMinutes: margin };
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

export function calculateCatchResults(
  departures: Departure[],
  walkingTime: number,
  time: number,
): DepartureWithCatch[] {
  return departures.map((departure) => ({
    ...departure,
    catchResult: calculateCatchResult(departure, walkingTime, time),
  }));
}
