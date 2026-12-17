import type { APIRoute } from "astro";
import { catalogFilters, getCatalog } from "../lib/catalog";
import { catalogPageCount, catalogPagePath } from "../lib/catalog-pagination";
import { emberaStoryPath } from "../lib/embera";
import { productPath, siteUrl } from "../lib/site";

export const GET: APIRoute = async () => {
  const { items } = await getCatalog();
  const pages = Array.from({ length: catalogPageCount(items.length) }, (_, index) => catalogPagePath(index + 1));
  const scopes = catalogFilters(items).filter(({ count }) => count > 0).flatMap((scope) =>
    Array.from({ length: catalogPageCount(scope.count) }, (_, index) => catalogPagePath(index + 1, scope)),
  );
  const routes = ["/", ...pages, ...scopes, emberaStoryPath, ...items.map(({ slug }) => productPath(slug))];
  const entries = routes.map((route) => `  <url><loc>${siteUrl(route)}</loc></url>`);
  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries, "</urlset>", "",
  ].join("\n");
  return new Response(sitemap, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
