import { JSONSchema7 } from 'json-schema';

export const catalogSchema: JSONSchema7 = {
  type: 'object',
  properties: {
    number: { type: 'string' },
    limit: { type: 'number' },
  },
};

export const collectionsSchema: JSONSchema7 = {
  type: 'object',
  properties: {
    number: { type: 'string' },
    limit: { type: 'number' },
  },
};

const productProperties: JSONSchema7['properties'] = {
  name: { type: 'string', minLength: 1 },
  description: { type: 'string' },
  price: { type: 'number', minimum: 0 },
  currency: { type: 'string', pattern: '^[A-Z]{3}$' },
  images: { type: 'array', maxItems: 10, uniqueItems: true, items: { type: 'string', pattern: '^https?://' } },
  retailerId: { type: 'string' },
  url: { type: 'string', pattern: '^https?://', maxLength: 2048 },
  isHidden: { type: 'boolean' },
  originCountryCode: { type: 'string', pattern: '^[A-Z]{2}$' },
};

// Unknown fields are rejected so a misspelled or unsupported field fails loudly instead of being silently dropped.
export const createProductSchema: JSONSchema7 = {
  type: 'object',
  properties: productProperties,
  required: ['name', 'description', 'price', 'currency'],
  additionalProperties: false,
};

// originCountryCode can only be set on creation (Baileys' ProductUpdate omits it).
const updatableProperties = Object.fromEntries(
  Object.entries(productProperties).filter(([key]) => key !== 'originCountryCode'),
) as JSONSchema7['properties'];

export const updateProductSchema: JSONSchema7 = {
  type: 'object',
  properties: { productId: { type: 'string', minLength: 1 }, ...updatableProperties },
  required: ['productId'],
  minProperties: 2,
  additionalProperties: false,
};

export const deleteProductsSchema: JSONSchema7 = {
  type: 'object',
  properties: {
    productIds: { type: 'array', minItems: 1, items: { type: 'string', minLength: 1 } },
  },
  required: ['productIds'],
};

export const orderDetailsSchema: JSONSchema7 = {
  type: 'object',
  properties: {
    orderId: { type: 'string', minLength: 1 },
    token: { type: 'string', minLength: 1 },
  },
  required: ['orderId', 'token'],
};
