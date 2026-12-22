const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** The site's public address, used in link previews and the sitemap. */
export const siteUrl =
  process.env.NEXTAUTH_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");
