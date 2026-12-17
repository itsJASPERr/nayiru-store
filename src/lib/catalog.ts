import { getCollection, type CollectionEntry } from "astro:content";
import { catalogFacets, catalogLabelId, matchesCatalogScope, type CatalogFilter, type CatalogScope } from "./catalog-navigation";
import { categoryIds, categoryInfo, collections } from "./categories";
import { productPath } from "./site";

export type Product = CollectionEntry<"products">["data"];

export async function getCatalog() {
  const entries = (await getCollection("products")).map(({ data }) => data);
  const slugs = new Set<string>();
  for (const item of entries) {
    if (slugs.has(item.slug)) {
      throw new Error(`Duplicate product slug: ${item.slug}`);
    }
    slugs.add(item.slug);
  }

  const published = entries.filter((item) => item.state === "published");
  const editorial = published.length === 0;
  const items = editorial ? entries.filter((item) => item.state === "editorial") : published;
  const paths = new Set<string>();
  for (const item of items) {
    const path = productPath(item);
    if (paths.has(path)) throw new Error(`Duplicate product URL: ${path}`);
    paths.add(path);
  }
  items.sort((first, second) =>
    first.position - second.position || first.title.localeCompare(second.title, "es"),
  );
  return { items, editorial };
}

export function catalogFilterItems(items: Product[], scope?: CatalogScope) {
  return scope ? items.filter((item) => matchesCatalogScope(catalogFacets(item), scope)) : items;
}

export function catalogFilters(items: Product[]): CatalogFilter[] {
  const labels = new Map<string, string>();
  for (const item of items) {
    for (const label of [...item.tags, ...item.materials]) {
      const id = catalogLabelId(label);
      if (id && !labels.has(id)) labels.set(id, label.trim());
    }
  }

  const scopes: Omit<CatalogFilter, "count">[] = [
    ...categoryIds.map((id) => ({ kind: "categoria" as const, id, label: categoryInfo[id].label })),
    ...collections.map(({ id, label }) => ({ kind: "coleccion" as const, id, label })),
    ...[...labels].sort((a, b) => a[1].localeCompare(b[1], "es"))
      .map(([id, label]) => ({ kind: "etiqueta" as const, id, label })),
  ];
  return scopes.map((scope) => ({ ...scope, count: catalogFilterItems(items, scope).length }));
}

export function relatedProducts(item: Product, items: Product[]) {
  const collection = categoryInfo[item.category].collection;
  const others = items.filter(({ slug }) => slug !== item.slug);
  const related = others.filter(({ category }) => categoryInfo[category].collection === collection);
  return (related.length ? related : others).slice(0, 3);
}
