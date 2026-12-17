import type { APIRoute } from "astro";
import { getCatalog } from "../../../lib/catalog";
import { catalogCard, type CatalogSearchEntry } from "../../../lib/catalog-card";
import { catalogFacets, normalizeCatalogText } from "../../../lib/catalog-navigation";
import { categoryInfo } from "../../../lib/categories";

export const GET: APIRoute = async () => {
  const { items } = await getCatalog();
  const entries = items.map((item): CatalogSearchEntry => {
    const category = categoryInfo[item.category];
    return {
      ...catalogCard(item),
      ...catalogFacets(item),
      search: normalizeCatalogText([item.title, category.label, item.description, item.story, item.origin, ...item.tags, ...item.materials]
        .filter(Boolean).join(" ")),
    };
  });
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
