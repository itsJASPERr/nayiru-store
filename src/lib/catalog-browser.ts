import type { CatalogSearchEntry } from "./catalog-card";
import { catalogPageCount, catalogPageItems, catalogPagePath, catalogResultLabel } from "./catalog-pagination";
import { collections } from "./categories";
import { sitePath } from "./site";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
}

function productNode(template: HTMLTemplateElement, item: CatalogSearchEntry) {
  const fragment = template.content.cloneNode(true) as DocumentFragment;
  const card = fragment.querySelector<HTMLAnchorElement>("a")!;
  const image = card.querySelector("img")!;
  card.href = item.href;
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
  card.querySelector<HTMLElement>(".nayiru-stock")!.hidden = !item.soldOut;
  return fragment;
}

export function initCatalog() {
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
  const title = document.querySelector("[data-catalog-title]");
  const indexUrl = catalog?.dataset.indexUrl;
  if (!catalog || !form || !search || !sort || !grid || !template || !count || !empty || !error || !clear
      || !pagination || !previous || !next || !label || !title || !indexUrl) return;

  const nativePage = Number(catalog.dataset.page);
  const nativeTotal = Number(catalog.dataset.total);
  const nativeCards = [...grid.children];
  const filters = [...catalog.querySelectorAll<HTMLAnchorElement>("[data-filter]")];
  const sortValues = new Set([...sort.options].map(({ value }) => value));
  let catalogIndex: Promise<CatalogSearchEntry[]> | undefined;
  let renderVersion = 0;

  const getIndex = () => catalogIndex ??= fetch(indexUrl)
    .then((response) => {
      if (!response.ok) throw new Error("Catalog index unavailable");
      return response.json() as Promise<CatalogSearchEntry[]>;
    })
    .catch((reason: unknown) => {
      catalogIndex = undefined;
      throw reason;
    });

  const pageUrl = (page: number, text: string, category: string, order: string) => {
    const url = new URL(sitePath(catalogPagePath(page)), location.origin);
    if (text) url.searchParams.set("q", text);
    if (category) url.searchParams.set("collection", category);
    if (order !== "best") url.searchParams.set("sort", order);
    return url;
  };

  const render = async () => {
    const version = ++renderVersion;
    const query = new URLSearchParams(location.search);
    const text = (query.get("q") ?? "").trim().slice(0, 120);
    const category = query.get("collection") ?? "";
    const requestedSort = query.get("sort") ?? "best";
    const order = sortValues.has(requestedSort) ? requestedSort : "best";
    const requestedPage = Number(location.pathname.match(/\/pagina\/(\d+)\/?$/)?.[1] ?? 1);
    const filtered = !!(text || category || order !== "best");

    search.value = text;
    sort.value = order;
    title.textContent = collections.find(({ id }) => id === category)?.label ?? "Colección NAYIRU";
    clear.hidden = !filtered;
    error.hidden = true;
    for (const filter of filters) {
      const selected = filter.dataset.filter ?? "";
      if (selected === category) filter.setAttribute("aria-current", "true");
      else filter.removeAttribute("aria-current");
      filter.href = pageUrl(1, text, selected, order).href;
    }

    let total = nativeTotal;
    let page = nativePage;
    if (filtered || requestedPage !== nativePage) {
      grid.setAttribute("aria-busy", "true");
      grid.hidden = true;
      pagination.hidden = true;
      empty.hidden = true;
      count.textContent = "Cargando piezas…";
      try {
        const entries = await getIndex();
        if (version !== renderVersion) return;
        const words = normalize(text).split(/\s+/).filter(Boolean);
        const matches = entries.filter((item) =>
          (!category || category === item.category || category === item.collection)
            && words.every((word) => item.search.includes(word)),
        );
        if (order !== "best") {
          const direction = order === "title-desc" ? -1 : 1;
          matches.sort((first, second) => direction * first.title.localeCompare(second.title, "es"));
        }
        total = matches.length;
        page = Math.min(requestedPage, catalogPageCount(total));
        grid.replaceChildren(...catalogPageItems(matches, page).map((item) => productNode(template, item)));
      } catch {
        if (version !== renderVersion) return;
        grid.removeAttribute("aria-busy");
        count.textContent = "";
        error.hidden = false;
        return;
      }
    } else if (grid.firstElementChild !== nativeCards[0]) {
      grid.replaceChildren(...nativeCards);
    }

    if (page !== requestedPage) {
      const url = pageUrl(page, text, category, order);
      url.hash = location.hash;
      history.replaceState(null, "", url);
    }

    grid.removeAttribute("aria-busy");
    grid.hidden = total === 0;
    empty.hidden = total !== 0;
    count.textContent = catalogResultLabel(total, page, text);
    const pages = catalogPageCount(total);
    pagination.hidden = pages <= 1;
    label.textContent = "Página " + page + " de " + pages;
    previous.hidden = page <= 1;
    next.hidden = page >= pages;
    for (const [link, destination] of [[previous, page - 1], [next, page + 1]] as const) {
      if (link.hidden) link.removeAttribute("href");
      else link.href = pageUrl(destination, text, category, order).href + "#catalogo";
    }
  };

  const navigate = async (url: URL, focus = false) => {
    if (!url.search && url.pathname !== sitePath(catalogPagePath(nativePage))) {
      url.hash = "catalogo";
      location.assign(url);
      return;
    }
    if (url.href !== location.href) history.pushState(null, "", url);
    const pending = render();
    const version = renderVersion;
    await pending;
    if (version !== renderVersion) return;
    if (focus) catalog.focus({ preventScroll: true });
    catalog.scrollIntoView({ block: "start", behavior: "instant" });
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const category = new URLSearchParams(location.search).get("collection") ?? "";
    void navigate(pageUrl(1, search.value.trim().slice(0, 120), category, sort.value));
  });

  for (const link of [...filters, clear, previous, next]) {
    link.addEventListener("click", (event) => {
      if (!link.hasAttribute("href") || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const url = new URL(link.href);
      const paging = link === previous || link === next;
      if (paging && !url.search) return;
      event.preventDefault();
      void navigate(url, paging);
    });
  }

  window.addEventListener("popstate", () => void render());
  void render();
}
