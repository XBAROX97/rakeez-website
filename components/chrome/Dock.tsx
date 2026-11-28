import type { Dict } from "@/dictionaries/types";
import { VOICE_CONFIGURED } from "@/lib/voice";

import { CallCard } from "./CallCard";
import { ReplyCard } from "./ReplyCard";

/**
 * The dock — the corner where the two bound-in cards sit.
 *
 * Position lives HERE and in neither card. Two independently `fixed` elements
 * in the same corner is how a second affordance ends up covering the first, and
 * the collision would be locale-dependent: the reply card's width is the width
 * of its label, and "Contact Us" and "اتصل بنا" are not the same width. Stacked
 * in one column with `items-end`, they cannot overlap in either language.
 *
 * `end-0`, not `right-0` — the whole document is direction-agnostic, so in
 * Arabic the dock moves to the left edge with everything else.
 *
 * The call card is omitted entirely when NEXT_PUBLIC_LIVEKIT_TOKEN_URL is unset
 * rather than rendered as a control that cannot work. That is the same contract
 * the coupon keeps with CONTACT_CONFIGURED: degrade by disappearing, never by
 * leaving a live-looking button that fails on press.
 */
export function Dock({ dict }: { dict: Dict }) {
  return (
    <div className="fixed bottom-0 end-0 z-40 flex flex-col items-end print:hidden">
      {VOICE_CONFIGURED ? <CallCard dict={dict} /> : null}
      <ReplyCard dict={dict} />
    </div>
  );
}
