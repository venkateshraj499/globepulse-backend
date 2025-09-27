import { ParsedQs } from 'qs';

export const normalizeQueryParams = (query: ParsedQs): Record<string, unknown> => {
  return Object.entries(query).reduce<Record<string, unknown>>((acc, [key, value]) => {
    if (Array.isArray(value)) {
      acc[key] = value[0];
    } else {
      acc[key] = value as string | undefined;
    }
    return acc;
  }, {});
};
