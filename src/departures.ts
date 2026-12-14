import type { DepartureStatus } from "./types";

export function getDepartureStatusLabel(value: DepartureStatus): string {
  switch (value.kind) {
    case "on-time":
      return "I tid";
    case "delayed":
      return `${value.delayMinutes} min försenad`;
    case "cancelled":
      return "Inställd";
  }
}

// 1. Delayminutes ska bara finnas på delayed för att endast försenade avgångar ska kunna visa sina försenade minutes.
// 2. 2. Efterom att den kollar om kind är delayed, och endast delayed har delayedmins
// 3. Skulle fått en TS error