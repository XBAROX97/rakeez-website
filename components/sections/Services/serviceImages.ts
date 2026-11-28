import type { ServiceId } from "@/data/services";

export type ServiceImage = { file: string; w: number; h: number; focus?: string };

/**
 * Real screenshots only (never stock art), so only the services with actual
 * delivered work get a photo here. Hosting, marketing and security fall back
 * to the morphing line-art in LineMorph until real shots exist for them.
 */
export const SERVICE_IMAGES: Partial<Record<ServiceId, ServiceImage[]>> = {
  web: [{ file: "rakeez-hr.webp", w: 1400, h: 900, focus: "top" }],
  mobile: [{ file: "rakeez-hr-mobile.webp", w: 1794, h: 876, focus: "left top" }],
  software: [
    { file: "whatsapp-automation.webp", w: 1400, h: 1400, focus: "center" },
    { file: "voice-agent.webp", w: 711, h: 474, focus: "center" },
  ],
};
