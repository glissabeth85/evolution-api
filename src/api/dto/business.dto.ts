export class NumberDto {
  number: string;
}

export class getCatalogDto {
  number?: string;
  limit?: number;
  cursor?: string;
}

export class getCollectionsDto {
  number?: string;
  limit?: number;
}

// Catalog management (Baileys only, undocumented WhatsApp protocol: test on a lab number first).
export class ProductDto {
  name: string;
  description: string;
  /** Sent to WhatsApp as-is. Unconfirmed whether WhatsApp expects units or thousandths (10.50 -> 10500). */
  price: number;
  /** ISO 4217 code, e.g. "UYU", "USD". */
  currency: string;
  /** Public image URLs; Baileys downloads them and uploads them to WhatsApp. */
  images?: string[];
  retailerId?: string;
  url?: string;
  isHidden?: boolean;
  /** ISO country code of origin; omit for "exempt". */
  originCountryCode?: string;
}

export class UpdateProductDto extends ProductDto {
  productId: string;
}

export class DeleteProductsDto {
  productIds: string[];
}

export class OrderDetailsDto {
  /** orderMessage.orderId from the messages.upsert event. */
  orderId: string;
  /** orderMessage.token from the same event (base64). */
  token: string;
}
