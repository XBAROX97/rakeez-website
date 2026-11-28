import { SERVICES, type ServiceId } from "./services";

/**
 * URL slug for each service page. ASCII and the same in both locales.
 *
 * `web-development`, `software-development` and `cloud-solutions` keep their
 * old URLs so existing search rankings carry over. Slugs that were retired in
 * the 2026-11 redesign are 301-redirected in deploy/nginx/rakeez.conf.
 */
export const SERVICE_SLUGS: Record<ServiceId, string> = {
  web: "web-development",
  mobile: "mobile-apps",
  software: "software-development",
  hosting: "cloud-solutions",
  marketing: "marketing-branding",
  security: "security-systems",
};

const BY_SLUG = new Map<string, ServiceId>(
  SERVICES.map((s) => [SERVICE_SLUGS[s.id], s.id]),
);

export function serviceIdFromSlug(slug: string): ServiceId | undefined {
  return BY_SLUG.get(slug);
}

/** Path for one service page, trailing slash to match `trailingSlash: true`. */
export function servicePath(locale: string, id: ServiceId): string {
  return `/${locale}/services/${SERVICE_SLUGS[id]}/`;
}
