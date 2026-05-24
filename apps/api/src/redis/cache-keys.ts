export const ShortAnalyticsKey = {
    build: (userId: string, slug: string) =>
        `short_analytics:${userId}:${slug}`,
};

export const RedirectCacheKey = {
    build: (slug: string) =>
        `redirect_cache:${slug}`,
};