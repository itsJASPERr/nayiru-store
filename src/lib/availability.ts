export const availabilityStates = ["in_stock", "sold_out", "on_request"] as const;
export type Availability = (typeof availabilityStates)[number];

export const availabilityDetails = {
  in_stock: { label: "En stock", action: "Consultar por WhatsApp" },
  sold_out: { label: "Sin stock", action: "Consultar reposición por WhatsApp" },
  on_request: { label: "Disponible a pedido", action: "Consultar disponibilidad por WhatsApp" },
} satisfies Record<Availability, { label: string; action: string }>;

export function productAvailability(item: { state: string; availability?: Availability; sold_out?: boolean }) {
  if (item.state !== "published") return undefined;
  return item.availability ?? (item.sold_out ? "sold_out" : "on_request");
}

export function availabilityLabel(availability: Availability, quantity?: number) {
  const { label } = availabilityDetails[availability];
  if (availability !== "in_stock" || quantity === undefined) return label;
  return `${label} · ${quantity} ${quantity === 1 ? "unidad" : "unidades"}`;
}
