import type { Product } from "./catalog";
import type { catalogFacets } from "./catalog-navigation";
import { categoryInfo } from "./categories";
import { formatPrice, productPath, sitePath } from "./site";

export interface CatalogCard {
  href: string;
  title: string;
  categoryLabel: string;
  image?: string;
  price?: string;
  soldOut: boolean;
}

export interface CatalogSearchEntry extends CatalogCard, ReturnType<typeof catalogFacets> {
  search: string;
}

export function catalogCard(item: Product): CatalogCard {
  return {
    href: sitePath(productPath(item.slug)),
    title: item.title,
    categoryLabel: categoryInfo[item.category].label,
    image: item.image ? sitePath(item.image) : undefined,
    price: item.state === "published"
      ? item.price_ars === undefined ? "Consultar precio" : formatPrice(item.price_ars)
      : undefined,
    soldOut: item.sold_out,
  };
}
