// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import {
  formatDepartureTime,
  getCatchResultLabel,
  getDepartureStatusLabel,
} from "./departures";
import type { Site, SavedSite, DepartureWithCatch } from "./types";

// ---------- Exemplet ----------

function itemToElement(
  item: Site,
  index: number,
  onSelect: (site: Site) => void,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h1");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = item.name;

  const button: HTMLButtonElement = document.createElement("button");
  button.textContent = "Välj";
  button.setAttribute("id", `button-${String(index + 1)}`);

  button.addEventListener("click", () => {
    onSelect(item);
  });

  body.append(title);
  body.append(button);
  li.append(body);
  return li;
}

function savedtoElement(
  site: SavedSite,
  index: number,
  onSelect: (site: SavedSite) => void,
  onDelete: (site: SavedSite) => void,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";
  const innerBody = document.createElement("div");
  innerBody.className = "event__innerbody";

  const title = document.createElement("h1");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = site.name;

  const minutes = document.createElement("p");
  minutes.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  minutes.textContent = `Gångtid: ${String(site.walkingMinutes)} min`;

  const buttons = document.createElement("div");
  buttons.className = "sites-buttons";

  const button: HTMLButtonElement = document.createElement("button");

  button.textContent = "Visa avgångar";
  button.setAttribute("id", `saved-${site.id}`);
  button.classList.add("departure-button");

  const closeBtn: HTMLButtonElement = document.createElement("button");
  closeBtn.className = "gg-close";
  closeBtn.ariaLabel = `${site.name} tas bort från listan`;
  closeBtn.setAttribute("id", `close-${site.id}`);

  button.addEventListener("click", () => {
    onSelect(site);
  });

  closeBtn.addEventListener("click", () => {
    onDelete(site);
  });

  innerBody.append(title, minutes);
  buttons.append(button, closeBtn);
  body.append(innerBody, buttons);
  li.append(body);

  return li;
}

export function renderSiteResults(
  listEl: HTMLElement,
  sites: Site[],
  onSelect: (site: Site) => void,
): void {
  if (sites.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent =
      "Inga hållplatser matchar din sökning. Prova ett annat namn.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(
    ...sites.map((site, index) => itemToElement(site, index, onSelect)),
  );
}

export function renderSavedSites(
  listEl: HTMLElement,
  sites: SavedSite[],
  onSelect: (site: SavedSite) => void,
  onDelete: (site: Site) => void,
): void {
  if (sites.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Du har inga sparade hållplatser ännu.";
    listEl.replaceChildren(empty);
    return;
  }

  // sites.forEach((site, index) => {
  //   const li = document.createElement("li");
  //   li.className = "event";
  //   // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  //   li.style.setProperty("--i", String(index));

  //   const body = document.createElement("div");
  //   body.className = "event__body";

  //   const title = document.createElement("h2");
  //   title.className = "event__title";
  //   // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  //   title.textContent = site.name;

  //   const minutes = document.createElement("p");
  //   minutes.className = "event__title";
  //   // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  //   minutes.textContent = String(site.walkingMinutes);

  //   body.append(title, minutes);
  //   li.append(body);
  // });

  listEl.replaceChildren(
    ...sites.map((site, index) =>
      savedtoElement(site, index, onSelect, onDelete),
    ),
  );
}

function departureToElement(
  departure: DepartureWithCatch,
  index: number,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const departureBody = document.createElement("div");
  departureBody.className = "event__body";

  const mode = departure.transportMode.toUpperCase();

  const line = document.createElement("span");
  line.className = "departure-line";
  line.dataset.mode = mode;
  line.textContent = departure.lineNumber;

  const title = document.createElement("h3");
  title.className = "departure-destination";
  title.textContent = departure.destination;

  const subtitle = document.createElement("p");
  subtitle.className = "departure-mode";

  switch (mode) {
    case "TRAIN":
      subtitle.textContent = "Pendeltåg";
      break;
    case "METRO":
      subtitle.textContent = "Tunnelbana";
      break;
    case "BUS":
      subtitle.textContent = "Buss";
      break;
    case "TRAM":
      subtitle.textContent = "Spårvagn";
      break;
    default:
      subtitle.textContent = departure.transportMode;
  }

  const departureTime = document.createElement("p");
  departureTime.className = "departure-time";
  departureTime.textContent = `${formatDepartureTime(departure.expectedTime)}`;

  const departureStatus = document.createElement("p");
  departureStatus.className = "departure-status";
  departureStatus.dataset.status = departure.status.kind;
  departureStatus.textContent = getDepartureStatusLabel(departure.status);

  const departureCatch = document.createElement("p");
  departureCatch.className = "departure-catch";
  departureCatch.dataset.kind = departure.catchResult.kind;
  departureCatch.textContent = getCatchResultLabel(departure.catchResult);

  departureBody.append(
    line,
    title,
    subtitle,
    departureTime,
    departureStatus,
    departureCatch,
  );
  li.append(departureBody);

  return li;
}

export function renderDepartures(
  listEl: HTMLElement,
  departures: DepartureWithCatch[],
): void {
  if (departures.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Det finns inga avgångar att ladda.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(
    ...departures.map((departure, index) =>
      departureToElement(departure, index),
    ),
  );
}
