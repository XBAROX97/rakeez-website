import { WhatsAppIcon } from "@/components/ui/Icon";
import { SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";

/**
 * Persistent WhatsApp button. Position is owned by Dock.tsx, which stacks it
 * with the call card so the two can never overlap in either language.
 */
export function ReplyCard({ dict }: { dict: Dict }) {
  return (
    <a
      href={SITE.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className="m-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-5 py-3 font-bold text-white shadow-[0_14px_30px_-12px_rgba(11,22,40,0.7)] ring-1 ring-white/10 transition-transform hover:-translate-y-0.5"
    >
      <span className="grid size-7 place-items-center rounded-full bg-gold text-navy">
        <WhatsAppIcon size={16} />
      </span>
      <span className="text-3">{dict.cta.contactUs}</span>
    </a>
  );
}
