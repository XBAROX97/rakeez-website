import { ALL_PROJECTS, type Project } from "./projects";

export type ProjectId = Project["id"];

/** URL slug for each case-study page. ASCII and the same in both locales. */
export const WORK_SLUGS: Record<ProjectId, string> = {
  rakeezHr: "rakeez-hr",
  hrMobile: "rakeez-hr-mobile",
  whatsappAutomation: "whatsapp-automation",
  voiceAgent: "voice-agent",
};

const BY_SLUG = new Map<string, ProjectId>(
  ALL_PROJECTS.map((p) => [WORK_SLUGS[p.id], p.id]),
);

export function projectIdFromSlug(slug: string): ProjectId | undefined {
  return BY_SLUG.get(slug);
}

/** Path for one case-study page, trailing slash to match `trailingSlash: true`. */
export function workPath(locale: string, id: ProjectId): string {
  return `/${locale}/work/${WORK_SLUGS[id]}/`;
}
