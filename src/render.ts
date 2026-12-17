// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { Site } from "./types";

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

  const title = document.createElement("h2");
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

export function renderSiteResults(
  listEl: HTMLElement,
  sites: Site[],
  onSelect: (site: Site) => void,
): void {
  if (sites.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Hittade inga hållplatser";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(
    ...sites.map((site, index) => itemToElement(site, index, onSelect)),
  );
}
