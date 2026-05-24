export const ShortAnalyticsKey = {
    build: (userId: string, slug: string) =>
        `short_analytics:${userId}:${slug}`,
};