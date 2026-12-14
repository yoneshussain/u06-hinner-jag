import type { Site, SavedSite } from "./types";

export function createSavedSite(site: Site, mins: number): SavedSite {
  return {
    ...site,
    walkingMinutes: mins,
  };
}

export function updateWalkingMinutes(
  savedSite: SavedSite,
  newTime: number,
): SavedSite {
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
