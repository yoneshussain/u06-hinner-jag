export function urlFor(source: string | null, site: string): string {
  switch (source) {
    case "sl":
      return `https://transport.integration.sl.se/v1/sites/${encodeURIComponent(site)}/departures`;
    case "trasig":
      return "/data/events-trasig.json";
    case "broken":
      return "/data/finns-inte.json";
    default:
      return "/data/events.json";
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchJson(
  url: string,
  latency: number,
): Promise<unknown> {
  await wait(latency);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  if (!response.headers.get("content-type")?.includes("json")) {
    throw new Error("Svaret hade fel dataformat.");
  }

  const data: unknown = await response.json();
  return data;
}

export async function fetchDepartures(siteId: number): Promise<unknown> {
  return await fetchJson(
    `https://transport.integration.sl.se/v1/sites/${siteId}/departures`,
    500,
  );
}

export async function fetchSites(): Promise<unknown> {
  return await fetchJson("/data/sites.json", 500);
}
