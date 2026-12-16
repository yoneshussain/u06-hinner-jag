// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { ListItem, Site } from "./types";

// ---------- Exemplet ----------

function itemToElement(item: ListItem, index: number): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h2");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = item.title;

  body.append(title);
  li.append(body);
  return li;
}

export function renderList(listEl: HTMLElement, items: ListItem[]): void {
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Inget att visa.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(...items.map(itemToElement));
}

export function renderSiteResults(
  listEl: HTMLElement,
  sites: Site[],
  onSelect: (site: Site) => void,
): void {
  sites.forEach((site) => {
    const li: HTMLLIElement = document.createElement("li");
    li.textContent = site.name;

    const button: HTMLButtonElement = document.createElement("button");

    button.textContent = "Välj";

    button.addEventListener("click", () => {
      onSelect(site);
    });
    listEl.replaceChildren(li, button);
  });
}
