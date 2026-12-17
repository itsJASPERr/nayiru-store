import type { Product } from "./catalog";
import { productAvailability, type Availability } from "./availability";
import type { catalogFacets } from "./catalog-navigation";
import { categoryInfo } from "./categories";
import { formatPrice, productPath, sitePath } from "./site";

export interface CatalogCard {
  href: string;
  title: string;
  categoryLabel: string;
  image?: string;
  price?: string;
  availability?: Availability;
  stockQuantity?: number;
}

export interface CatalogSearchEntry extends CatalogCard, ReturnType<typeof catalogFacets> {
  search: string;
}

export function catalogCard(item: Product): CatalogCard {
  const availability = productAvailability(item);
  return {
    href: sitePath(productPath(item)),
    title: item.title,
    categoryLabel: categoryInfo[item.category].label,
    image: item.image ? sitePath(item.image) : undefined,
    price: item.state === "published"
      ? item.price_ars === undefined ? "Consultar precio" : formatPrice(item.price_ars)
      : undefined,
    availability,
    stockQuantity: availability === "in_stock" ? item.stock_quantity : undefined,
  };
}
