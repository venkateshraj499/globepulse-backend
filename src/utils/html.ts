const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
};

export const stripHtmlTags = (value: string): string => value.replace(/<[^>]+>/g, '');

export const decodeHtmlEntities = (value: string): string =>
  value.replace(/(&amp;|&lt;|&gt;|&quot;|&#39;|&apos;)/g, (entity) => ENTITY_MAP[entity] ?? entity);

export const sanitizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();
