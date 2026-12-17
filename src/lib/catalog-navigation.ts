import { categoryInfo, type Category } from "./categories";
import { sitePath } from "./site";

export interface CatalogScope {
  kind: "categoria" | "coleccion" | "etiqueta";
  id: string;
}

export interface CatalogFilter extends CatalogScope {
  label: string;
  count: number;
}

export function normalizeCatalogText(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
}

export function catalogLabelId(label: string) {
  return normalizeCatalogText(label).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

export function catalogFacets(item: { category: Category; tags: string[]; materials: string[] }) {
  return {
    category: item.category,
    collection: categoryInfo[item.category].collection,
    labels: [...new Set([...item.tags, ...item.materials].map(catalogLabelId).filter(Boolean))],
  };
}

export function matchesCatalogScope(item: ReturnType<typeof catalogFacets>, scope?: CatalogScope) {
  if (!scope) return true;
  switch (scope.kind) {
    case "categoria": return item.category === scope.id;
    case "coleccion": return item.collection === scope.id;
    case "etiqueta": return item.labels.includes(scope.id);
  }
}

export function catalogReturnPath(value: string | null, origin: string) {
  if (!value) return undefined;
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return undefined;
  }
  const shop = sitePath("/es/shop/");
  if (url.origin !== origin || !url.pathname.startsWith(shop)) return undefined;
  const route = url.pathname.slice(shop.length);
  if (!/^(?:(?:categoria|coleccion|etiqueta)\/[^/]+\/)?(?:pagina\/[1-9]\d*\/)?$/.test(route)) return undefined;
  return url.pathname + url.search;
}

export function catalogProductHref(product: string, catalog: string) {
  return product + "?" + new URLSearchParams({ desde: catalog });
}
