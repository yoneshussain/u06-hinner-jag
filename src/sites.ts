import type { Site, SavedSite } from "./types";

export function createSavedSite(site: Site, mins: number): SavedSite {
  if (!isValidWalkingMinutes(mins)) {
    throw new Error(
      "Gångtiden måste vara ett heltal mellan 0 och 120 minuter!",
    );
  }
  return {
    ...site,
    walkingMinutes: mins,
  };
}

export function updateWalkingMinutes(
  savedSite: SavedSite,
  newTime: number,
): SavedSite {
  if (!isValidWalkingMinutes(newTime)) {
    throw new Error(
      "Gångtiden måste vara ett heltal mellan 0 och 120 minuter!",
    );
  }
  return {
    ...savedSite,
    walkingMinutes: newTime,
  };
}

export function isValidWalkingMinutes(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 120
  );
}
