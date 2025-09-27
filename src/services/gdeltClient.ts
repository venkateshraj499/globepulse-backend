import { config } from '../config';
import { CategoryId, StoryDetail, StorySummary } from '../types/api';
import { AppError } from '../utils/appError';
import { parseGdeltDate, toGdeltDate } from '../utils/datetime';
import { decodeHtmlEntities, sanitizeWhitespace } from '../utils/html';
import { createStoryId, extractUrlFromId } from '../utils/id';

interface GdeltDocArticle {
  url: string;
  url_mobile?: string;
  title: string;
  seendate?: string;
  socialimage?: string;
  domain?: string;
  language?: string;
  sourcecountry?: string;
  excerpt?: string;
}

interface GdeltDocResponse {
  articles?: GdeltDocArticle[];
}

interface GeoFeature {
  type: 'Feature';
  properties: {
    name: string;
    count?: number;
    shareimage?: string;
    html?: string;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface GeoResponse {
  type: 'FeatureCollection';
  features: GeoFeature[];
}

interface GeoAnchor {
  url: string;
  title: string;
  locationName: string;
  locationCountry?: string;
  latitude: number;
  longitude: number;
  thumbnail?: string;
}

export interface StoryQueryOptions {
  category: CategoryId;
  limit?: number;
  includeDescription?: boolean;
  since?: string;
}

const GEO_BASE_URL = 'https://api.gdeltproject.org/api/v2/geo/geo';
const DEFAULT_FETCH_TIMEOUT = 8000;

const normalizeLimit = (requested?: number, maxRecords = config.gdelt.maxRecords) => {
  if (!requested || Number.isNaN(requested)) {
    return maxRecords;
  }

  return Math.max(1, Math.min(requested, maxRecords));
};

const determineFetchSize = (limit: number, maxRecords: number) => {
  const expanded = Math.max(limit * 3, limit);
  return Math.min(expanded, maxRecords);
};

const withTimeout = async <T>(promise: Promise<T>, timeoutMs = DEFAULT_FETCH_TIMEOUT): Promise<T> => {
  const timeout = new Promise<never>((_, reject) => {
    const timer = setTimeout(() => reject(new Error('Request timed out')), timeoutMs);
    (promise as Promise<unknown>).finally(() => clearTimeout(timer));
  });

  return Promise.race([promise, timeout]);
};

const parseLocation = (location: string): { city: string; country?: string } => {
  const parts = location
    .split(',')
    .map((part) => sanitizeWhitespace(decodeHtmlEntities(part)))
    .filter(Boolean);

  if (parts.length === 0) {
    return { city: 'Unknown' };
  }

  if (parts.length === 1) {
    return { city: parts[0], country: parts[0] };
  }

  const city = parts[0];
  const country = parts[parts.length - 1];

  return { city, country };
};

const parseAnchors = (html?: string): Pick<GeoAnchor, 'url' | 'title'>[] => {
  if (!html) {
    return [];
  }

  const anchors: Pick<GeoAnchor, 'url' | 'title'>[] = [];
  const anchorRegex = /<a\s+href=\"([^\"]+)\"[^>]*>(.*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = anchorRegex.exec(html))) {
    const [, url, rawTitle] = match;
    const title = sanitizeWhitespace(decodeHtmlEntities(rawTitle));
    anchors.push({ url, title });
  }

  return anchors;
};

const buildDocUrl = (query: string, limit: number, since?: string): URL => {
  const url = new URL(config.gdelt.baseUrl);
  url.searchParams.set('query', query);
  url.searchParams.set('mode', config.gdelt.defaultMode);
  url.searchParams.set('format', config.gdelt.format);
  url.searchParams.set('sort', config.gdelt.defaultSort);
  url.searchParams.set('maxrecords', String(limit));

  const gdeltSince = since ? toGdeltDate(since) : null;
  if (gdeltSince) {
    url.searchParams.set('startdatetime', gdeltSince);
  }

  return url;
};

const buildGeoUrl = (query: string, limit: number): URL => {
  const url = new URL(GEO_BASE_URL);
  url.searchParams.set('query', query);
  url.searchParams.set('maxrecords', String(limit));
  url.searchParams.set('format', 'geojson');
  return url;
};

const fetchJson = async <T>(url: URL): Promise<T> => {
  try {
    const response = await withTimeout(
      fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
        },
      }),
    );

    if (!response.ok) {
      throw new AppError({
        message: `Upstream request failed with status ${response.status}`,
        statusCode: 502,
        code: 'upstream_error',
        details: { url: url.toString(), statusText: response.statusText },
      });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError({
      message: 'Failed to fetch data from GDELT',
      statusCode: 502,
      code: 'upstream_unreachable',
      details: {
        url: url.toString(),
        error: error instanceof Error ? error.message : String(error),
      },
    });
  }
};

const buildStory = (
  anchor: GeoAnchor,
  category: CategoryId,
  article: GdeltDocArticle,
  includeDescription: boolean,
): StorySummary => ({
  id: createStoryId(anchor.url),
  category,
  city: anchor.locationName,
  country: anchor.locationCountry,
  latitude: anchor.latitude,
  longitude: anchor.longitude,
  headline: article.title,
  description: includeDescription ? article.excerpt ?? article.title : undefined,
  publishedAt: parseGdeltDate(article.seendate),
  source: article.domain,
  spotlight: false,
  tags: [category],
  thumbnailUrl: article.socialimage ?? anchor.thumbnail,
});

const enrichAnchors = (feature: GeoFeature): GeoAnchor[] => {
  const anchors = parseAnchors(feature.properties.html);
  const { city, country } = parseLocation(feature.properties.name);
  const [longitude, latitude] = feature.geometry.coordinates;

  return anchors.map((anchor) => ({
    ...anchor,
    locationName: city,
    locationCountry: country,
    latitude,
    longitude,
    thumbnail: feature.properties.shareimage,
  }));
};

export class GdeltClient {
  private readonly baseUrl: string;
  private readonly maxRecords: number;

  constructor(baseUrl = config.gdelt.baseUrl, maxRecords = config.gdelt.maxRecords) {
    this.baseUrl = baseUrl;
    this.maxRecords = maxRecords;
  }

  async fetchStories(options: StoryQueryOptions & { query: string }): Promise<StorySummary[]> {
    const limit = normalizeLimit(options.limit, this.maxRecords);
    const fetchSize = determineFetchSize(limit, this.maxRecords);
    const docUrl = buildDocUrl(options.query, fetchSize, options.since);
    const geoUrl = buildGeoUrl(options.query, fetchSize);

    const [docResponse, geoResponse] = await Promise.all([
      fetchJson<GdeltDocResponse>(docUrl),
      fetchJson<GeoResponse>(geoUrl),
    ]);

    const articles = docResponse.articles ?? [];
    const normalizeUrl = (value: string) => {
      try {
        const parsed = new URL(value.startsWith('http') ? value : `https://${value}`);
        parsed.hash = '';
        return parsed.host + parsed.pathname.replace(/\/+$/, '');
      } catch (error) {
        return value;
      }
    };

    const articleByUrl = new Map(articles.map((article) => [normalizeUrl(article.url), article]));

    const anchorCandidates = (geoResponse.features ?? []).flatMap(enrichAnchors);

    const seenUrls = new Set<string>();
    const dedupedAnchors: GeoAnchor[] = [];

    for (const anchor of anchorCandidates) {
      if (seenUrls.has(anchor.url)) {
        continue;
      }
      seenUrls.add(anchor.url);
      dedupedAnchors.push(anchor);
    }

    const includeDescription = options.includeDescription ?? true;
    const stories: StorySummary[] = [];

    for (const anchor of dedupedAnchors) {
      const article = articleByUrl.get(normalizeUrl(anchor.url));

      if (!article) {
        continue;
      }

      const language = article.language?.toLowerCase();
      if (language && language !== 'english') {
        continue;
      }

      stories.push(buildStory(anchor, options.category, article, includeDescription));

      if (stories.length >= limit) {
        break;
      }
    }

    return stories;
  }

  async fetchStoryById(id: string): Promise<StoryDetail | null> {
    const url = extractUrlFromId(id);

    if (!url) {
      return null;
    }

    const docUrl = buildDocUrl(`url:"${url}"`, 1);
    const docResponse = await fetchJson<GdeltDocResponse>(docUrl);
    const article = docResponse.articles?.[0];

    if (!article) {
      return null;
    }

    const detail: StoryDetail = {
      id,
      category: 'all',
      city: article.sourcecountry ?? 'Unknown',
      country: article.sourcecountry,
      headline: article.title,
      description: article.excerpt ?? article.title,
      publishedAt: parseGdeltDate(article.seendate),
      source: article.domain,
      content: article.excerpt ?? article.title,
      tags: ['all'],
    };

    return detail;
  }
}

export const gdeltClient = new GdeltClient();
