import { cn } from "@/lib/cn";

/**
 * A Latin document code inside Arabic text: a phone number, CR number, VAT
 * number, short address.
 *
 * `<bdi dir="ltr">` is load-bearing, not decorative. In an RTL paragraph the
 * bidi algorithm reorders a run like "+966 53 649 9916" so the leading "+" and
 * the digit groups land in the wrong visual order — the number renders
 * plausibly and is wrong, which is worse than rendering broken. `bdi` isolates
 * the run so surrounding Arabic cannot reorder it.
 *
 * Martian Mono is loaded on Arabic pages for exactly this reason: there is no
 * Arabic monospace on Google Fonts, so codes stay in the Latin mono while
 * translated apparatus labels fall back to the grotesk.
 */
export function Code({
  children,
  className,
  ...rest
}: React.ComponentPropsWithoutRef<"bdi">) {
  return (
    <bdi
      dir="ltr"
      className={cn("font-mono tabular-nums", className)}
      style={{ fontFamily: "var(--f-mono)" }}
      {...rest}
    >
      {children}
    </bdi>
  );
}
