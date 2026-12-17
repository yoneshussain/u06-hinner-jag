import { fetchSites } from "./api";
import { parseSites } from "./parse";
import { renderSiteResults } from "./render";
import type { Site } from "./types";
import "./style.css";
import { searchSites } from "./sites";

// ---------- 1. el – alla delar av sidan som vi uppdaterar ----------

function find(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`Hittar inte ${selector} i index.html`);
  return found;
}

function findButton(selector: string): HTMLButtonElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLButtonElement))
    throw new Error(`${selector} är inte en knapp`);
  return found;
}

function findInput(selector: string): HTMLInputElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLInputElement))
    throw new Error(`${selector} är inte en input`);
  return found;
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  status: find("#status"),
  list: find("#site-results"),
  input: findInput("#site-search"),
};

// ---------- 2. state – allt appen vet just nu ----------

// state innehåller bara appens egna typer, aldrig unknown.
// Exemplet vet väldigt lite. Vilka lägen kan din app vara i, och vad vet den i varje läge?
const state: { sites: Site[]; selectedSite: Site | null } = {
  sites: [],
  selectedSite: null,
};

// ---------- 3. Actions – de enda funktionerna som ändrar något ----------

async function loadSites() {
  el.input.disabled = true;
  setButtonState("loading");
  el.loadLabel.textContent = "Laddar hållplatser...";
  el.status.textContent = "Laddar hållplatser...";

  try {
    const sites = await fetchSites();
    const parsedSites = parseSites(sites);

    state.sites = parsedSites.items;

    if (parsedSites.items.length === 0) {
      setButtonState("error");
      el.status.textContent = `Det finns inga hållplatser att ladda!`;
    }

    if (parsedSites.skipped > 0) {
      el.input.disabled = false;
      setButtonState("idle");
      el.loadLabel.textContent = "Sök hållplats";
      el.status.textContent = `Hållplatser laddade! Använd sökfältet för att söka på en avgång. (Kunde inte ladda ${parsedSites.skipped})`;
    }

    el.input.disabled = false;
    setButtonState("idle");
    el.loadLabel.textContent = "Sök hållplats";
    el.status.textContent =
      "Hållplatser laddade! Använd sökfältet för att söka på en avgång.";
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setButtonState("error");
    el.status.textContent = `Kunde inte ladda hållplatser. Försök igen genom att uppdatera sidan! (${message}).`;
  }
}

function selectSite(site: Site) {
  state.selectedSite = site;
  el.status.textContent = `Vald hållplats: ${site.name}`;
  el.input.value = "";
}

type ButtonState = "idle" | "loading" | "success" | "error";

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Sök",
  loading: "Söker...",
  success: "Klart",
  error: "Försök igen",
};

let resetTimer: number | undefined;

// TypeScript säger bara vilket läge knappen är i. style.css bestämmer hur läget ser ut.
function setButtonState(buttonState: ButtonState): void {
  el.loadButton.dataset.state = buttonState;
  el.loadLabel.textContent = BUTTON_LABEL[buttonState];
  el.loadButton.disabled = buttonState === "loading";

  // "Klart!" är ett ögonblick: tillbaka till vila efter 1,5 sekunder.
  window.clearTimeout(resetTimer);
  if (buttonState === "success") {
    resetTimer = window.setTimeout(() => setButtonState("idle"), 1500);
  }
}

// ---------- 4. Wiring – lyssna på vad användaren vill, anropa en action ----------

document.addEventListener("DOMContentLoaded", () => void loadSites());
el.input.addEventListener("input", () => {
  const result = searchSites(state.sites, el.input.value);
  renderSiteResults(el.list, result, selectSite);
  console.log(state.selectedSite);
});

//////

// const dep1: Departure = {
//   destination: "Skarpnäck",
//   lineNumber: "17",
//   transportMode: "METRO",
//   scheduledTime: new Date("2026-12-15T17:30:00").getTime(),
//   expectedTime: new Date("2026-12-15T17:30:00").getTime(),
//   status: { kind: "on-time" },
// };

// const dep2: Departure = {
//   destination: "Farsta Strand",
//   lineNumber: "18",
//   transportMode: "METRO",
//   scheduledTime: new Date("2026-12-15T17:40:00").getTime(),
//   expectedTime: new Date("2026-12-15T17:45:00").getTime(),
//   status: { kind: "delayed", delayMinutes: 5 },
// };

// const dep3: Departure = {
//   destination: "Hagsätra",
//   lineNumber: "19",
//   transportMode: "METRO",
//   scheduledTime: new Date("2026-12-15T17:45:00").getTime(),
//   expectedTime: new Date("2026-12-15T17:45:00").getTime(),
//   status: { kind: "cancelled" },
// };

// console.log(getDepartureStatusLabel(dep1.status));
// console.log(getDepartureStatusLabel(dep2.status));
// console.log(getDepartureStatusLabel(dep3.status));
// console.log(formatDepartureTime(dep3.scheduledTime));
// console.log(calculateDelayMinutes(dep1.scheduledTime, dep1.expectedTime));
// console.log(calculateDelayMinutes(dep2.scheduledTime, dep2.expectedTime));

// const sites = await fetchSites();
// const parsedSites = parseSites(sites);

// console.log("Passed:", parsedSites.items.length);
// console.log("Skipped:", parsedSites.skipped);
// for (let i = 0; i < 5; i++) {
//   console.log(parsedSites.items[i]);
// }

// const departures = await fetchDepartures(parsedSites.items[5].id);
// const parsedDepartures = parseDepartures(departures);

// console.log(parsedDepartures);
