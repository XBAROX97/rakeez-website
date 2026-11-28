import type { Dict } from "@/dictionaries/types";

/**
 * The six services, in the order they are offered (2026-11 redesign).
 *
 * Grouped the same way as the company profile and services deck:
 * software (web, mobile, software), cloud & growth (hosting, marketing),
 * and security & low-current systems. Websites and apps lead because that is
 * where the ad campaigns point.
 */
export type ServiceId = keyof Dict["services"]["items"] & keyof Dict["servicePages"];

export type ServiceGroup = "software" | "cloud" | "security";

/**
 * Three hover-preview illustrations per service (no text, so they are shared
 * between English and Arabic) — see components/fx/ServiceHoverPreview.tsx.
 */
export const SERVICES: ReadonlyArray<{ id: ServiceId; group: ServiceGroup; images: readonly [string, string, string] }> = [
  {
    id: "web",
    group: "software",
    images: ["/services/websites-web-apps-1.webp", "/services/websites-web-apps-2.webp", "/services/websites-web-apps-3.webp"],
  },
  {
    id: "mobile",
    group: "software",
    images: ["/services/mobile-apps-1.webp", "/services/mobile-apps-2.webp", "/services/mobile-apps-3.webp"],
  },
  {
    id: "software",
    group: "software",
    images: [
      "/services/custom-systems-dashboards-1.webp",
      "/services/custom-systems-dashboards-2.webp",
      "/services/custom-systems-dashboards-3.webp",
    ],
  },
  {
    id: "hosting",
    group: "cloud",
    images: ["/services/hosting-support-1.webp", "/services/hosting-support-2.webp", "/services/hosting-support-3.webp"],
  },
  {
    id: "marketing",
    group: "cloud",
    images: ["/services/marketing-branding-1.webp", "/services/marketing-branding-2.webp", "/services/marketing-branding-3.webp"],
  },
  {
    id: "security",
    group: "security",
    images: [
      "/services/security-low-current-1.webp",
      "/services/security-low-current-2.webp",
      "/services/security-low-current-3.webp",
    ],
  },
] as const;
