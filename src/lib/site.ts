export const siteConfig = {
  name: "RuneScope",
  title: "RuneScope - RS3 Stats Lookup",
  description:
    "Look up RuneScape 3 player levels, experience, ranks, RuneScore, and clue scroll stats by display name.",
  keywords: [
    "RuneScape 3 stats",
    "RS3 hiscores",
    "RuneScape player lookup",
    "RuneScape levels",
    "RuneScape ranks",
  ],
} as const;

export function getSiteUrl(): URL {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    "http://localhost:3000";
  const normalizedUrl = configuredUrl.startsWith("http")
    ? configuredUrl
    : `https://${configuredUrl}`;

  return new URL(normalizedUrl);
}
