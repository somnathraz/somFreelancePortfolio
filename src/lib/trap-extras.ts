/**
 * Site-side extras for a trap. The trace JSON stays the source of truth for the replay;
 * these are editorial additions that do not belong in the shared trace schema.
 */
export interface TrapReel {
    platform: "youtube" | "instagram";
    url: string;
    /** YouTube video id, used to embed the Short. */
    youtubeId?: string;
}

export interface TrapAlternative {
    approach: string;
    when: string;
}

export interface TrapExtras {
    /** Series this trap belongs to, shown under the title. */
    series?: string;
    reels?: TrapReel[];
    /** Other accepted fixes, from the trap's README in interview-traps. */
    otherFixes?: TrapAlternative[];
}

const EXTRAS: Record<string, TrapExtras> = {
    "url-shortener-core-design": {
        series: "URL Shortener",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/IXoW0dAlyV0", youtubeId: "IXoW0dAlyV0" },
            { platform: "instagram", url: "https://www.instagram.com/codewithsom/reel/DfCJSCah3me/" },
        ],
    },
    "url-shortener-id-collision": {
        series: "URL Shortener",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/YG0KFxI3E44", youtubeId: "YG0KFxI3E44" },
            { platform: "instagram", url: "https://www.instagram.com/reel/DfFXnq2NyhU/" },
        ],
    },
    "url-shortener-stale-redirect": {
        series: "URL Shortener",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/BwByCYoXWWk", youtubeId: "BwByCYoXWWk" },
            { platform: "instagram", url: "https://www.instagram.com/reel/DfHZD7AtLY2/" },
        ],
    },
    "url-shortener-analytics-hot-path": {
        series: "URL Shortener",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/lRmHR_uYPVc", youtubeId: "lRmHR_uYPVc" },
        ],
    },
    "url-shortener-vanity-alias-race": {
        series: "URL Shortener",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/d38JjMlOKog", youtubeId: "d38JjMlOKog" },
        ],
    },
    "rate-limiter-core-design": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/KO7UE7HPALY", youtubeId: "KO7UE7HPALY" },
        ],
    },
    "rate-limiter-counter-race": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/tw9OroqGMZM", youtubeId: "tw9OroqGMZM" },
        ],
    },
    "rate-limiter-window-burst": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/oJp78df0Stc", youtubeId: "oJp78df0Stc" },
        ],
    },
    "rate-limiter-per-server": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/-RS3CI_aaqY", youtubeId: "-RS3CI_aaqY" },
        ],
    },
    "rate-limiter-immortal-key": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/_fU1WWnSQ4Q", youtubeId: "_fU1WWnSQ4Q" },
        ],
    },
    "rate-limiter-redis-down": {
        series: "Rate Limiter",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/wiEij1MHzxc", youtubeId: "wiEij1MHzxc" },
        ],
    },
    "payments-core-design": {
        series: "Payments",
    },
    "payments-double-charge": {
        series: "Payments",
    },
    "payments-idempotency-race": {
        series: "Payments",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/tEzYw_DWhbA", youtubeId: "tEzYw_DWhbA" },
        ],
    },
    "payments-charge-in-transaction": {
        series: "Payments",
    },
    "coupon-race": {
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/wpUaW_0VY8s", youtubeId: "wpUaW_0VY8s" },
        ],
    },
    "otp-bruteforce": {
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/HFhCrIAYxEI", youtubeId: "HFhCrIAYxEI" },
        ],
    },
    "booking-race-condition": {
        series: "Booking system",
        reels: [
            { platform: "youtube", url: "https://www.youtube.com/shorts/IL_yaTJ-g3c", youtubeId: "IL_yaTJ-g3c" },
            { platform: "instagram", url: "https://www.instagram.com/reel/18075774254741055/" },
        ],
        otherFixes: [
            { approach: "UPDATE … WHERE status = 'available'", when: "The default answer. Simple, fast, one round trip." },
            { approach: "SELECT … FOR UPDATE inside a transaction", when: "You need to read several rows and decide in code. Keep the transaction short and never hold it across a payment call." },
            { approach: "UNIQUE constraint and catch the violation", when: "Inserting the claim row is the natural write. Add it as a safety net either way." },
            { approach: "Optimistic locking (version column)", when: "Contention is rare and you do not want blocking." },
            { approach: "Distributed lock (for example Redis)", when: "The resource is not in one database. Usually overkill for this problem." },
        ],
    },
};

export function getTrapExtras(slug: string): TrapExtras {
    return EXTRAS[slug] ?? {};
}
