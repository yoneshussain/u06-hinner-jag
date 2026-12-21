import { fetchDepartures, fetchSites } from "./api";
import { parseDepartures, parseSavedSitesJson, parseSites } from "./parse";
import {
  renderDepartures,
  renderSavedSites,
  renderSiteResults,
} from "./render";
import type { DepartureWithCatch, SavedSite, Site } from "./types";
import "./style.css";
import { createSavedSite, searchSites } from "./sites";
import { calculateCatchResults } from "./departures";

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
  localStatus: find("#status-ls"),
  departureStatus: find("#departures-status"),
  list: find("#site-results"),
  savedList: find("#saved-sites"),
  departureList: find("#departure-list"),
  input: findInput("#site-search"),
  timeInput: findInput("#time-input"),
  depTitle: find("#dep-title"),
};

// ---------- 2. state – allt appen vet just nu ----------

// state innehåller bara appens egna typer, aldrig unknown.
// Exemplet vet väldigt lite. Vilka lägen kan din app vara i, och vad vet den i varje läge?
const state: {
  sites: Site[];
  selectedSite: Site | null;
  savedSites: SavedSite[];
  activeSavedSite: SavedSite | null;
  departures: DepartureWithCatch[];
} = {
  sites: [],
  selectedSite: null,
  savedSites: [],
  activeSavedSite: null,
  departures: [],
};

// ---------- 3. Actions – de enda funktionerna som ändrar något ----------

type ButtonState = "idle" | "loading" | "success" | "error";

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Spara hållplats",
  loading: "Sparar…",
  success: "Sparad!",
  error: "Försök igen",
};

const SAVE_LABEL: Record<ButtonState, string> = {
  idle: "Visa avgångar",
  loading: "Laddar avgångar…",
  success: "Klart!",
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
    resetTimer = window.setTimeout(() => {
      setButtonState("idle");
      el.status.textContent = `Sök efter en hållplats och välj den i listan.`;
      el.status.style.color = "#6b665e";
    }, 5000);
  }
}

function setChooseButtonState(
  buttonState: ButtonState,
  button: HTMLButtonElement,
): void {
  button.dataset.state = buttonState;
  button.textContent = SAVE_LABEL[buttonState];
  button.disabled = buttonState === "loading";
  el.departureStatus.textContent = `Laddar avgångar...`;

  // "Klart!" är ett ögonblick: tillbaka till vila efter 1,5 sekunder.
  window.clearTimeout(resetTimer);
  if (buttonState === "success") {
    resetTimer = window.setTimeout(() => {
      setChooseButtonState("idle", button);
      el.departureStatus.textContent = `Välj en hållplats för att visa avgångarna för den hållplatsen.`;
      el.departureStatus.style.color = "#6b665e";
    }, 5000);
  }
}

async function loadSites() {
  el.input.disabled = true;
  setButtonState("loading");
  el.loadLabel.textContent = "Läser in hållplatser…";
  el.status.textContent = "Läser in hållplatser…";

  try {
    const sites = await fetchSites();
    const parsedSites = parseSites(sites);

    state.sites = parsedSites.items;

    if (parsedSites.items.length === 0) {
      setButtonState("error");
      el.status.textContent = `Inga hållplatser kunde läsas in. Ladda om sidan och försök igen.`;
      return;
    }

    if (parsedSites.skipped > 0) {
      el.input.disabled = false;
      setButtonState("idle");
      el.loadLabel.textContent = "Spara hållplats";
      el.status.innerText = `Vissa hållplatser kunde inte läsas in (${parsedSites.skipped} st.). Sök efter en hållplats och välj den i listan.`;
      return;
    }

    el.input.disabled = false;
    setButtonState("idle");
    el.loadLabel.textContent = "Spara hållplats";
    el.status.innerText = `Sök efter en hållplats och välj den i listan.`;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setButtonState("error");
    el.status.textContent = `Det gick inte att läsa in hållplatserna. Ladda om sidan och försök igen. (${message})`;
  }
}

function selectSite(site: Site) {
  state.selectedSite = site;
  el.status.innerText = `Vald hållplats: ${site.name}\nAnge gångtiden i minuter och spara hållplatsen.`;

  el.input.value = "";
  console.log(state.selectedSite);
}

function saveSelectedSite(): void {
  if (state.selectedSite === null) {
    setButtonState("error");
    el.status.textContent =
      "Välj en hållplats i sökresultatet innan du sparar.";
    el.status.style.color = "#912626";
    return;
  }

  const selectedSite = state.selectedSite;
  if (
    selectedSite !== null &&
    selectedSite.id !== null &&
    state.savedSites.some((site) => selectedSite.id === site.id)
  ) {
    setButtonState("error");
    el.status.textContent =
      "Hållplatsen finns redan bland dina sparade hållplatser.";
    el.status.style.color = "#912626";
    return;
  }

  try {
    const walkingMinutes = el.timeInput.valueAsNumber;
    const site = createSavedSite(selectedSite, walkingMinutes);

    const sitesToSave = state.savedSites;
    const newSavedSites = [...sitesToSave, site];
    saveSites(newSavedSites);
    state.savedSites = newSavedSites;

    setButtonState("success");
    el.status.textContent =
      "Hållplatsen har lagts till under Mina hållplatser.";
    el.status.style.color = "#366433";
    el.timeInput.value = "";
    const result = searchSites(state.sites, "");
    renderSiteResults(el.list, result, selectSite);
    state.selectedSite = null;

    console.log(state);
  } catch (error) {
    setButtonState("error");
    const message = error instanceof Error ? error.message : String(error);
    el.status.textContent = `${message}`;
    el.status.style.color = "#912626";
  }
}

function saveSites(sites: SavedSite[]): void {
  if (sites.length === 0) return;

  const sitesToSave = JSON.stringify(sites);
  console.log(sitesToSave);

  localStorage.setItem("savedSites", sitesToSave);
}

function deleteSites(siteToDelete: Site): void {
  const filteredSites = state.savedSites.filter(
    (site) => site.id !== siteToDelete.id,
  );
  try {
    const sitesToSave = JSON.stringify(filteredSites);
    console.log(sitesToSave);

    if (filteredSites.length === 0) {
      localStorage.removeItem("savedSites");
    } else {
      localStorage.setItem("savedSites", sitesToSave);
    }

    state.savedSites = filteredSites;

    if (state.activeSavedSite?.id === siteToDelete.id) {
      state.activeSavedSite = null;
      state.departures = [];
      renderDepartures(el.departureList, []);
      el.depTitle.textContent = `Avgångar`;
      el.departureStatus.textContent = `Inga avgångar hittades.`;
    }

    renderSavedSites(
      el.savedList,
      state.savedSites,
      loadDepartures,
      deleteSites,
    );
  } catch (error) {
    setButtonState("error");
    const message = error instanceof Error ? error.message : String(error);
    el.status.textContent = `${message}`;
    el.status.style.color = "#912626";
  }
}

function loadSavedSites(): void {
  try {
    const loadSaved = localStorage.getItem("savedSites");
    const parsedSaved = parseSavedSitesJson(loadSaved);

    state.savedSites = parsedSaved.items;

    if (parsedSaved.skipped > 0) {
      el.localStatus.textContent = `Kunde inte ladda ${parsedSaved.skipped} sparade hållplatser från local storage.`;
      return;
    }

    if (parsedSaved.items.length > 0) {
      el.localStatus.textContent = `Laddat ${parsedSaved.items.length} hållplats(er) från local storage.`;
      el.localStatus.style.color = "#366433";
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    el.localStatus.textContent = `${message}`;
  }
}

async function loadDepartures(site: SavedSite): Promise<void> {
  const button = findButton(`#saved-${site.id}`);
  setChooseButtonState("loading", button);
  state.savedSites.forEach((site) => {
    const allButtons = findButton(`#saved-${site.id}`);
    const deleteButtons = findButton(`#close-${site.id}`);
    allButtons.disabled = true;
    deleteButtons.disabled = true;
  });
  el.loadButton.disabled = true;
  el.input.disabled = true;

  state.activeSavedSite = site;
  el.depTitle.textContent = `Avgångar för ${site.name} (Gångtid: ${site.walkingMinutes} min)`;
  el.departureList.innerHTML = "";
  state.departures = [];

  try {
    const data = await fetchDepartures(site.id);
    const parsedData = parseDepartures(data);

    state.departures = calculateCatchResults(
      parsedData.items,
      site.walkingMinutes,
      Date.now(),
    );

    if (parsedData.items.length === 0) {
      setChooseButtonState("error", button);
      el.departureStatus.textContent = `Inga avgångar hittades för ${site.name}.`;
      state.savedSites.forEach((site) => {
        const allButtons = findButton(`#saved-${site.id}`);
        const deleteButtons = findButton(`#close-${site.id}`);
        deleteButtons.disabled = false;
        allButtons.disabled = false;
      });
      el.loadButton.disabled = false;
      el.input.disabled = false;

      return;
    }

    if (parsedData.skipped > 0) {
      state.savedSites.forEach((site) => {
        const allButtons = findButton(`#saved-${site.id}`);
        const deleteButtons = findButton(`#close-${site.id}`);
        deleteButtons.disabled = false;
        allButtons.disabled = false;
      });
      el.loadButton.disabled = false;
      el.input.disabled = false;

      setChooseButtonState("idle", button);
      button.textContent = "Visa avgångar";
      renderDepartures(el.departureList, state.departures);
      el.departureStatus.innerText = `Vissa avgångar kunde inte läsas in (${parsedData.skipped} st.)`;
      return;
    }

    renderDepartures(el.departureList, state.departures);
    state.savedSites.forEach((site) => {
      const allButtons = findButton(`#saved-${site.id}`);
      allButtons.disabled = false;
      const deleteButtons = findButton(`#close-${site.id}`);
      deleteButtons.disabled = false;
    });
    el.loadButton.disabled = false;
    el.input.disabled = false;

    setChooseButtonState("idle", button);
    button.textContent = "Visa avgångar";
    el.departureStatus.innerText = `Avgångar laddade!`;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setChooseButtonState("error", button);
    state.savedSites.forEach((site) => {
      const allButtons = findButton(`#saved-${site.id}`);
      const deleteButtons = findButton(`#close-${site.id}`);
      deleteButtons.disabled = false;
      allButtons.disabled = false;
    });
    el.loadButton.disabled = false;
    el.input.disabled = false;

    el.departureStatus.textContent = `Det gick inte att läsa in hållplatserna. Ladda om sidan och försök igen. (${message})`;
  }
}

// ---------- 4. Wiring – lyssna på vad användaren vill, anropa en action ----------

document.addEventListener("DOMContentLoaded", () => {
  loadSites();
  loadSavedSites();
  const result = searchSites(state.sites, el.input.value);
  renderSiteResults(el.list, result, selectSite);
  renderSavedSites(el.savedList, state.savedSites, loadDepartures, deleteSites);
  renderDepartures(el.departureList, []);
});

el.input.addEventListener("input", () => {
  const result = searchSites(state.sites, el.input.value);
  renderSiteResults(el.list, result, selectSite);
  setButtonState("idle");
  el.loadLabel.textContent = "Spara hållplats";
  el.status.textContent = `Sök efter en hållplats och välj den i listan.`;
  el.status.style.color = "#6b665e";
});

el.loadButton.addEventListener("click", () => {
  saveSelectedSite();
  renderSavedSites(el.savedList, state.savedSites, loadDepartures, deleteSites);
});
