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
  /** Public image URLs (max 5 MB each). Evolution downloads them, converts them to JPEG and uploads them to WhatsApp. */
  images?: string[];
  retailerId?: string;
  /** Product link shown on the product page (e.g. your web shop). Sent via a patched Baileys (`<url>` tag). */
  url?: string;
  isHidden?: boolean;
  /** ISO country code of origin; omit for "exempt". */
  originCountryCode?: string;
}

/** Partial update: only the fields sent are changed. Images, when sent, replace the current ones. */
export class UpdateProductDto {
  productId: string;
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  images?: string[];
  retailerId?: string;
  url?: string;
  isHidden?: boolean;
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
