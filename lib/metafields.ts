export interface Metafield {
  key: string;
  value: string;
  type?: string;
  namespace?: string;
}

export type MetafieldInput = Metafield | null | undefined;

export function normalizeMetafields(
  metafields?: MetafieldInput[] | null
): Metafield[] {
  if (!metafields) {
    return [];
  }

  return metafields.filter(
    (field): field is Metafield =>
      field !== null &&
      field !== undefined &&
      typeof field.key === 'string' &&
      typeof field.value === 'string' &&
      field.key.length > 0 &&
      field.value.length > 0
  );
}
