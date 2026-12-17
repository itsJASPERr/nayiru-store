import { availabilityLabel } from "./availability";
import type { CatalogSearchEntry } from "./catalog-card";
import { catalogProductHref, matchesCatalogScope, normalizeCatalogText, type CatalogScope } from "./catalog-navigation";
import { catalogPageCount, catalogPageItems, catalogPagePath, catalogResultLabel } from "./catalog-pagination";
import { sitePath } from "./site";

function scopeFrom(element: HTMLElement): CatalogScope | undefined {
  const { kind, filterId } = element.dataset;
  if (!filterId || (kind !== "categoria" && kind !== "coleccion" && kind !== "etiqueta")) return undefined;
  return { kind, id: filterId };
}

function pageUrl(page: number, scope: CatalogScope | undefined, text: string, order: string) {
  const url = new URL(sitePath(catalogPagePath(page, scope)), location.origin);
  if (text) url.searchParams.set("q", text);
  if (order !== "best") url.searchParams.set("sort", order);
  url.hash = "catalogo";
  return url;
}

function productNode(template: HTMLTemplateElement, item: CatalogSearchEntry, catalogPath: string) {
  const fragment = template.content.cloneNode(true) as DocumentFragment;
  const card = fragment.querySelector<HTMLAnchorElement>("a")!;
  const image = card.querySelector("img")!;
  card.href = catalogProductHref(item.href, catalogPath);
  if (item.image) {
    image.src = item.image;
    image.hidden = false;
    card.querySelector(".nayiru-card-photo")!.classList.remove("nayiru-photo-missing");
    card.querySelector<HTMLElement>("[data-card-no-photo]")!.hidden = true;
  }
  card.querySelector("h3")!.textContent = item.title;
  card.querySelector(".nayiru-card-category")!.textContent = item.categoryLabel;
  card.querySelector<HTMLElement>(".nayiru-card-price")!.hidden = item.price === undefined;
  card.querySelector("[data-card-amount]")!.textContent = item.price ?? "";
  const badge = card.querySelector<HTMLElement>(".nayiru-availability")!;
  if (item.availability) {
    badge.dataset.availability = item.availability;
    badge.textContent = availabilityLabel(item.availability, item.stockQuantity);
    badge.hidden = false;
  }
  return fragment;
}

export async function initCatalog() {
  const catalog = document.querySelector<HTMLElement>("[data-catalog]");
  const form = catalog?.querySelector("form");
  const search = form?.querySelector<HTMLInputElement>("[name=q]");
  const sort = form?.querySelector<HTMLSelectElement>("[name=sort]");
  const grid = catalog?.querySelector<HTMLElement>("[data-product-grid]");
  const template = catalog?.querySelector<HTMLTemplateElement>("[data-product-template]");
  const count = catalog?.querySelector("[data-result-count]");
  const empty = catalog?.querySelector<HTMLElement>("[data-empty-state]");
  const error = catalog?.querySelector<HTMLElement>("[data-catalog-error]");
  const clear = catalog?.querySelector<HTMLAnchorElement>("[data-clear-filters]");
  const pagination = catalog?.querySelector<HTMLElement>("[data-pagination]");
  const previous = pagination?.querySelector<HTMLAnchorElement>("[data-page-previous]");
  const next = pagination?.querySelector<HTMLAnchorElement>("[data-page-next]");
  const label = pagination?.querySelector("[data-page-label]");
  const indexUrl = catalog?.dataset.indexUrl;
  if (!catalog || !form || !search || !sort || !grid || !template || !count || !empty || !error || !clear
      || !pagination || !previous || !next || !label || !indexUrl) return;

  const scope = scopeFrom(catalog);
  const page = Number(catalog.dataset.page);
  const query = new URLSearchParams(location.search);
  const text = (query.get("q") ?? "").trim().slice(0, search.maxLength);
  const requestedSort = query.get("sort");
  const order = requestedSort === "title-asc" || requestedSort === "title-desc" ? requestedSort : "best";
  const filters = [...catalog.querySelectorAll<HTMLAnchorElement>("[data-catalog-filter]")];

  // Existing shared links used one query parameter for both collections and categories.
  const legacyFilter = query.get("collection");
  if (!scope && legacyFilter) {
    const links = filters.filter((link) => link.dataset.filterId === legacyFilter);
    const target = links.find((link) => link.dataset.kind === "coleccion")
      ?? links.find((link) => link.dataset.kind === "categoria");
    if (target) {
      location.replace(pageUrl(Math.min(page, Number(target.dataset.pages)), scopeFrom(target), text, order));
      return;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    location.assign(pageUrl(1, scope, search.value.trim().slice(0, search.maxLength), sort.value));
  });
  sort.addEventListener("change", () => form.requestSubmit());

  search.value = text;
  sort.value = order;
  clear.hidden = !scope && !text && order === "best";
  if (!text && order === "best") return;

  for (const link of filters) link.href = pageUrl(1, scopeFrom(link), text, order).href;
  grid.setAttribute("aria-busy", "true");
  grid.style.visibility = "hidden";
  pagination.hidden = true;
  empty.hidden = true;
  count.textContent = "Cargando piezas…";
  try {
    const response = await fetch(indexUrl);
    if (!response.ok) throw new Error("Catalog index unavailable");
    const entries = await response.json() as CatalogSearchEntry[];
    const words = normalizeCatalogText(text).split(/\s+/).filter(Boolean);
    const matches = entries.filter((item) =>
      matchesCatalogScope(item, scope) && words.every((word) => item.search.includes(word)),
    );
    if (order !== "best") {
      const direction = order === "title-desc" ? -1 : 1;
      matches.sort((first, second) => direction * first.title.localeCompare(second.title, "es"));
    }
    const pages = catalogPageCount(matches.length);
    if (page > pages) {
      location.replace(pageUrl(pages, scope, text, order));
      return;
    }

    const current = pageUrl(page, scope, text, order);
    const catalogPath = current.pathname + current.search;
    grid.replaceChildren(...catalogPageItems(matches, page).map((item) => productNode(template, item, catalogPath)));
    grid.hidden = matches.length === 0;
    empty.hidden = matches.length !== 0;
    count.textContent = catalogResultLabel(matches.length, page, text);
    pagination.hidden = pages <= 1;
    label.textContent = `Página ${page} de ${pages}`;
    previous.hidden = page <= 1;
    next.hidden = page >= pages;
    for (const [link, destination] of [[previous, page - 1], [next, page + 1]] as const) {
      if (link.hidden) link.removeAttribute("href");
      else link.href = pageUrl(destination, scope, text, order).href;
    }
  } catch {
    grid.hidden = true;
    count.textContent = "";
    error.hidden = false;
  } finally {
    grid.removeAttribute("aria-busy");
    grid.style.removeProperty("visibility");
  }
}
