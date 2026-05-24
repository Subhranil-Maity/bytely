

export type RedirectCacheableObject = {
    redirectUrl: string;
    hasPassword: boolean;
    hasMaxVisits: boolean;
    expiry?: Date;
}