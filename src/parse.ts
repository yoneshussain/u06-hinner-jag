// Gränsen. Här går datan utifrån över till appens egna typer.
//
// In kommer unknown: svaret från fetch, och det som låg i localStorage.
// Ut kommer typerna från types.ts, eller ett besked om att datan inte gick att använda.
//
// Gränsen gör två saker:
//
//   1. Kontrollerar. Är det ett objekt? Finns fälten? Har de rätt typ?
//      Det är här dina type guards bor.
//
//   2. Översätter. Datan utifrån byggs om till appens språk.
//      Ta bara med det appen använder, och ge det appens egna namn.
//
// Ingen annan fil läser rådata. Allt innanför gränsen litar på typerna,
// och behöver därför inte kontrollera något en gång till.

import { calculateDelayMinutes } from "./departures";
import { isValidWalkingMinutes } from "./sites";
import type {
  Departure,
  DepartureStatus,
  ListItem,
  ParsedList,
  ParsedResult,
  SavedSite,
  Site,
} from "./types";

// ---------- Exemplet ----------
//
// Exemplet känner bara igen evenemang, och tar bara med id och titel.
// Prova ?source=trasig och ?source=sl och se vad gränsen säger.
//
// Två beslut är redan tagna här. Är de rätt för din app?
//   - Saknas hela listan kastas ett fel, och appen visar felläget.
//   - Är en enda rad trasig hoppas den över, och resten visas.

export function parseList(data: unknown): ParsedList {
  if (typeof data !== "object" || data === null) {
    throw new Error("datan är inte ett objekt");
  }
  if (!("events" in data) || !Array.isArray(data.events)) {
    throw new Error("datan innehåller ingen lista med evenemang");
  }

  // Array.isArray säger bara att det är en lista, inte vad som ligger i den.
  const rawItems: unknown[] = data.events;

  const items: ListItem[] = [];
  let skipped = 0;

  for (const raw of rawItems) {
    const item = parseItem(raw);
    if (item === null) {
      skipped += 1;
    } else {
      items.push(item);
    }
  }

  return { items, skipped };
}

// Kontrollerar en rad och översätter den. Lämnar tillbaka null om raden inte går att använda.
function parseItem(raw: unknown): ListItem | null {
  if (typeof raw !== "object" || raw === null) return null;
  if (!("id" in raw) || typeof raw.id !== "number") return null;
  if (!("title" in raw) || typeof raw.title !== "string") return null;

  // Bara det appen använder följer med in. Resten av datan stannar utanför.
  return { id: raw.id, title: raw.title };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseSite(raw: unknown): Site | null {
  return isRecord(raw) &&
    "id" in raw &&
    typeof raw.id === "number" &&
    Number.isSafeInteger(raw.id) &&
    raw.id > 0 &&
    "name" in raw &&
    typeof raw.name === "string" &&
    raw.name.trim().length > 0
    ? { id: raw.id, name: raw.name }
    : null;
}

export function parseItems<T>(
  rawItems: unknown[],
  parser: (raw: unknown) => T | null,
): ParsedResult<T> {
  const items: T[] = [];
  let skipped = 0;

  for (const rawItem of rawItems) {
    const item = parser(rawItem);
    if (item === null) {
      skipped++;
    } else {
      items.push(item);
    }
  }
  return {
    items: items,
    skipped: skipped,
  };
}

export function parseSites(raw: unknown): ParsedResult<Site> {
  if (!Array.isArray(raw)) {
    throw new Error("Hållplatslistan har ett oväntat dataformat.");
  }

  return parseItems(raw, parseSite);
}

export function parseDeparture(raw: unknown): Departure | null {
  if (
    isRecord(raw) &&
    typeof raw.destination === "string" &&
    raw.destination.trim().length > 0 &&
    "scheduled" in raw &&
    typeof raw.scheduled === "string" &&
    raw.scheduled.trim().length > 0 &&
    "expected" in raw &&
    typeof raw.expected === "string" &&
    raw.expected.trim().length > 0 &&
    "state" in raw &&
    typeof raw.state === "string" &&
    raw.state.trim().length > 0 &&
    "line" in raw &&
    isRecord(raw.line) &&
    "designation" in raw.line &&
    typeof raw.line.designation === "string" &&
    raw.line.designation.trim().length > 0 &&
    "transport_mode" in raw.line &&
    typeof raw.line.transport_mode === "string" &&
    raw.line.transport_mode.trim().length > 0
  ) {
    const scheduledTime = new Date(raw.scheduled).getTime();
    const expectedTime = new Date(raw.expected).getTime();
    const delayMinutes = calculateDelayMinutes(scheduledTime, expectedTime);
    if (!Number.isFinite(scheduledTime) || !Number.isFinite(expectedTime))
      return null;

    const status: DepartureStatus | null = parseDepartureStatus(
      raw.state,
      delayMinutes,
    );
    if (status === null) return null;

    return {
      destination: raw.destination,
      lineNumber: raw.line.designation,
      transportMode: raw.line.transport_mode,
      scheduledTime: scheduledTime,
      expectedTime: expectedTime,
      status: status,
    };
  } else {
    return null;
  }
}

export function parseDepartures(raw: unknown): ParsedResult<Departure> {
  if (
    !isRecord(raw) ||
    !("departures" in raw) ||
    !Array.isArray(raw.departures)
  ) {
    throw new Error("Avgångslistan har ett oväntat dataformat.");
  }

  return parseItems(raw.departures, parseDeparture);
}

function parseDepartureStatus(
  state: string,
  delayMinutes: number,
): DepartureStatus | null {
  if (state === "CANCELLED") {
    return { kind: "cancelled" };
  }
  if (
    (state === "EXPECTED" || state === "ATSTOP" || state === "BOARDING") &&
    delayMinutes <= 0
  ) {
    return { kind: "on-time" };
  }
  if (
    (state === "EXPECTED" || state === "ATSTOP" || state === "BOARDING") &&
    delayMinutes > 0
  ) {
    return {
      kind: "delayed",
      delayMinutes: delayMinutes,
    };
  }

  return null;
}

export function parseSavedSite(raw: unknown): SavedSite | null {
  if (
    !isRecord(raw) ||
    !parseSite(raw) ||
    !isValidWalkingMinutes(raw.walkingMinutes)
  ) {
    throw new Error(
      "Det gick inte att ladda hållplatserna från LOCAL STORAGE!",
    );
  }

  if (
    isRecord(raw) &&
    "id" in raw &&
    typeof raw.id === "number" &&
    Number.isSafeInteger(raw.id) &&
    raw.id > 0 &&
    "name" in raw &&
    typeof raw.name === "string" &&
    raw.name.trim().length > 0
  ) {
    return {
      id: raw.id,
      name: raw.name,
      walkingMinutes: raw.walkingMinutes,
    };
  }
  return null;
}

export function parseSavedSites(raw: unknown): ParsedResult<SavedSite> {
  if (!isRecord(raw) || !Array.isArray(raw)) {
    throw new Error("Inkommande datan är inte en array.");
  }

  return parseItems(raw, parseSavedSite);
}

export function parseSavedSitesJson(
  raw: string | null,
): ParsedResult<SavedSite> {
  if (raw === null) {
    throw new Error("Det finns ingen data att ladda.");
  }

  try {
    return parseSavedSites(raw);
  } catch {
    throw new Error(
      "Det gick inte att validera den datan som kommer från LOCALSTORAGE!",
    );
  }
}
