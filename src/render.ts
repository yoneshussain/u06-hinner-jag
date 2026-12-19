// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import { formatDepartureTime, getDepartureStatusLabel } from "./departures";
import type { Site, SavedSite, Departure } from "./types";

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

  const button: HTMLButtonElement = document.createElement("button");

  button.textContent = "Visa avgångar";
  button.setAttribute("id", `saved-${site.id}`);
  button.classList.add("departure-button");

  button.addEventListener("click", () => {
    onSelect(site);
  });

  innerBody.append(title, minutes);
  body.append(innerBody);
  body.append(button);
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
    ...sites.map((site, index) => savedtoElement(site, index, onSelect)),
  );
}

function departureToElement(
  departure: Departure,
  index: number,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const departureBody = document.createElement("div");
  departureBody.className = "event__body";

  const title = document.createElement("h1");
  title.textContent = `${departure.lineNumber} ─ ${departure.destination}`;

  const subtitle = document.createElement("h2");
  subtitle.textContent = `${departure.transportMode}`;

  const departureTime = document.createElement("h1");
  departureTime.textContent = `Avgår: ${formatDepartureTime(departure.expectedTime)}`;

  const departureStatus = document.createElement("h2");
  departureStatus.textContent = `${getDepartureStatusLabel(departure.status)}`;

  departureBody.append(title, subtitle, departureTime, departureStatus);
  li.append(departureBody);

  return li;
}

export function renderDepartures(
  listEl: HTMLElement,
  departures: Departure[],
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
