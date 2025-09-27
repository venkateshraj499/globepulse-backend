"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gdeltClient = exports.GdeltClient = void 0;
const config_1 = require("../config");
const appError_1 = require("../utils/appError");
const datetime_1 = require("../utils/datetime");
const html_1 = require("../utils/html");
const id_1 = require("../utils/id");
const GEO_BASE_URL = 'https://api.gdeltproject.org/api/v2/geo/geo';
const DEFAULT_FETCH_TIMEOUT = 8000;
const normalizeLimit = (requested, maxRecords = config_1.config.gdelt.maxRecords) => {
    if (!requested || Number.isNaN(requested)) {
        return maxRecords;
    }
    return Math.max(1, Math.min(requested, maxRecords));
};
const determineFetchSize = (limit, maxRecords) => {
    const expanded = Math.max(limit * 3, limit);
    return Math.min(expanded, maxRecords);
};
const withTimeout = async (promise, timeoutMs = DEFAULT_FETCH_TIMEOUT) => {
    const timeout = new Promise((_, reject) => {
        const timer = setTimeout(() => reject(new Error('Request timed out')), timeoutMs);
        promise.finally(() => clearTimeout(timer));
    });
    return Promise.race([promise, timeout]);
};
const parseLocation = (location) => {
    const parts = location
        .split(',')
        .map((part) => (0, html_1.sanitizeWhitespace)((0, html_1.decodeHtmlEntities)(part)))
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
const parseAnchors = (html) => {
    if (!html) {
        return [];
    }
    const anchors = [];
    const anchorRegex = /<a\s+href=\"([^\"]+)\"[^>]*>(.*?)<\/a>/gi;
    let match;
    while ((match = anchorRegex.exec(html))) {
        const [, url, rawTitle] = match;
        const title = (0, html_1.sanitizeWhitespace)((0, html_1.decodeHtmlEntities)(rawTitle));
        anchors.push({ url, title });
    }
    return anchors;
};
const buildDocUrl = (query, limit, since) => {
    const url = new URL(config_1.config.gdelt.baseUrl);
    url.searchParams.set('query', query);
    url.searchParams.set('mode', config_1.config.gdelt.defaultMode);
    url.searchParams.set('format', config_1.config.gdelt.format);
    url.searchParams.set('sort', config_1.config.gdelt.defaultSort);
    url.searchParams.set('maxrecords', String(limit));
    const gdeltSince = since ? (0, datetime_1.toGdeltDate)(since) : null;
    if (gdeltSince) {
        url.searchParams.set('startdatetime', gdeltSince);
    }
    return url;
};
const buildGeoUrl = (query, limit) => {
    const url = new URL(GEO_BASE_URL);
    url.searchParams.set('query', query);
    url.searchParams.set('maxrecords', String(limit));
    url.searchParams.set('format', 'geojson');
    return url;
};
const fetchJson = async (url) => {
    try {
        const response = await withTimeout(fetch(url.toString(), {
            headers: {
                Accept: 'application/json',
            },
        }));
        if (!response.ok) {
            throw new appError_1.AppError({
                message: `Upstream request failed with status ${response.status}`,
                statusCode: 502,
                code: 'upstream_error',
                details: { url: url.toString(), statusText: response.statusText },
            });
        }
        return (await response.json());
    }
    catch (error) {
        if (error instanceof appError_1.AppError) {
            throw error;
        }
        throw new appError_1.AppError({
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
const buildStory = (anchor, category, article, includeDescription) => ({
    id: (0, id_1.createStoryId)(anchor.url),
    category,
    city: anchor.locationName,
    country: anchor.locationCountry,
    latitude: anchor.latitude,
    longitude: anchor.longitude,
    headline: article.title,
    description: includeDescription ? article.excerpt ?? article.title : undefined,
    publishedAt: (0, datetime_1.parseGdeltDate)(article.seendate),
    source: article.domain,
    spotlight: false,
    tags: [category],
    thumbnailUrl: article.socialimage ?? anchor.thumbnail,
});
const enrichAnchors = (feature) => {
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
class GdeltClient {
    constructor(baseUrl = config_1.config.gdelt.baseUrl, maxRecords = config_1.config.gdelt.maxRecords) {
        this.baseUrl = baseUrl;
        this.maxRecords = maxRecords;
    }
    async fetchStories(options) {
        const limit = normalizeLimit(options.limit, this.maxRecords);
        const fetchSize = determineFetchSize(limit, this.maxRecords);
        const docUrl = buildDocUrl(options.query, fetchSize, options.since);
        const geoUrl = buildGeoUrl(options.query, fetchSize);
        const [docResponse, geoResponse] = await Promise.all([
            fetchJson(docUrl),
            fetchJson(geoUrl),
        ]);
        const articles = docResponse.articles ?? [];
        const normalizeUrl = (value) => {
            try {
                const parsed = new URL(value.startsWith('http') ? value : `https://${value}`);
                parsed.hash = '';
                return parsed.host + parsed.pathname.replace(/\/+$/, '');
            }
            catch (error) {
                return value;
            }
        };
        const articleByUrl = new Map(articles.map((article) => [normalizeUrl(article.url), article]));
        const anchorCandidates = (geoResponse.features ?? []).flatMap(enrichAnchors);
        const seenUrls = new Set();
        const dedupedAnchors = [];
        for (const anchor of anchorCandidates) {
            if (seenUrls.has(anchor.url)) {
                continue;
            }
            seenUrls.add(anchor.url);
            dedupedAnchors.push(anchor);
        }
        const includeDescription = options.includeDescription ?? true;
        const stories = [];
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
    async fetchStoryById(id) {
        const url = (0, id_1.extractUrlFromId)(id);
        if (!url) {
            return null;
        }
        const docUrl = buildDocUrl(`url:"${url}"`, 1);
        const docResponse = await fetchJson(docUrl);
        const article = docResponse.articles?.[0];
        if (!article) {
            return null;
        }
        const detail = {
            id,
            category: 'all',
            city: article.sourcecountry ?? 'Unknown',
            country: article.sourcecountry,
            headline: article.title,
            description: article.excerpt ?? article.title,
            publishedAt: (0, datetime_1.parseGdeltDate)(article.seendate),
            source: article.domain,
            content: article.excerpt ?? article.title,
            tags: ['all'],
        };
        return detail;
    }
}
exports.GdeltClient = GdeltClient;
exports.gdeltClient = new GdeltClient();
//# sourceMappingURL=gdeltClient.js.map