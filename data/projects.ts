import type { Dict } from "@/dictionaries/types";

/**
 * Portfolio entries. Images live in public/portfolio/. Only work that is
 * Rakeez's own is shown; client names stay off until each client clears it.
 */
export type Project = {
  id: keyof Dict["work"]["projects"];
  file: string;
  w: number;
  h: number;
  /** object-position for the cropped thumbnail. */
  focus?: string;
};

export const FEATURED: Project = {
  id: "rakeezHr",
  file: "rakeez-hr.png",
  w: 1400,
  h: 900,
  focus: "top",
};

export const PROJECTS: ReadonlyArray<Project> = [
  { id: "hrMobile", file: "rakeez-hr-mobile.webp", w: 1794, h: 876, focus: "left top" },
  { id: "whatsappAutomation", file: "whatsapp-automation.webp", w: 1400, h: 1400, focus: "center" },
  { id: "voiceAgent", file: "voice-agent.webp", w: 711, h: 474, focus: "center" },
];

/** FEATURED plus PROJECTS, in display order — the full set each case-study
 *  page is generated from. */
export const ALL_PROJECTS: ReadonlyArray<Project> = [FEATURED, ...PROJECTS];
