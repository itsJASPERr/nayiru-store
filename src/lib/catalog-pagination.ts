import type { CatalogScope } from "./catalog-navigation";

export const catalogPageSize = 20;

export function catalogPagePath(page = 1, scope?: CatalogScope) {
  const base = scope ? `/es/shop/${scope.kind}/${encodeURIComponent(scope.id)}/` : "/es/shop/";
  return page === 1 ? base : `${base}pagina/${page}/`;
}

export function catalogPageCount(products: number) {
  return Math.max(1, Math.ceil(products / catalogPageSize));
}

export function catalogPageItems<T>(items: T[], page: number) {
  const start = (page - 1) * catalogPageSize;
  return items.slice(start, start + catalogPageSize);
}

export function catalogResultLabel(total: number, page: number, query = "") {
  const start = (page - 1) * catalogPageSize + 1;
  const range = total > catalogPageSize ? `${start}–${Math.min(start + catalogPageSize - 1, total)} de ` : "";
  const result = range + (total === 1 ? "1 pieza" : `${total} piezas`);
  return query ? `${result} para «${query}»` : result;
}
