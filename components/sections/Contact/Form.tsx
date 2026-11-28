"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";
import { cn } from "@/lib/cn";
import {
  CONTACT_CONFIGURED,
  CONTACT_FIELDS,
  EMPTY_CONTACT,
  isValid,
  sendContact,
  validate,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";

import s from "./Form.module.css";

/* ---------------------------------------------------------------------------
 * THE COUPON — ruled blanks to write on.
 *
 * "use client" is spent here and in MapPlate, and nowhere else in the section.
 * Neither one is motion: this is a form's state, that is a deferred third-party
 * iframe.
 *
 * Every rule and every message comes from lib/contact.ts and the dictionary.
 * `validate()` returns dictionary KEYS rather than sentences, so the same three
 * rules produce Arabic errors on the Arabic page without this file — or that
 * one — knowing either language.
 * ------------------------------------------------------------------------- */

type Status = "idle" | "sending" | "sent" | "failed";

type Blank = {
  field: ContactField;
  type?: string;
  autoComplete?: string;
  /** Holds a Latin technical string in BOTH locales — see the note below. */
  ltr?: boolean;
  textarea?: boolean;
  /** Spans both columns of the coupon's bed. */
  wide?: boolean;
};

/**
 * The five blanks, in the order a reply coupon is filled in.
 *
 * The two `ltr` controls take `dir="ltr"` so the caret, the `@` and the `+966`
 * behave — and then `text-align: end` under :lang(ar), because `start` would
 * resolve against the element's own (now ltr) direction and hug the wrong edge
 * inside an otherwise right-aligned Arabic coupon. See Contact.module.css.
 */
/**
 * Which blanks must be filled, derived from the rules rather than restated
 * here: `validate` on an empty coupon reports exactly the required fields, so
 * `aria-required` can never drift out of step with what the form will actually
 * reject. Announced on the control because a screen reader otherwise learns a
 * field was mandatory only after a failed submit.
 */
const REQUIRED = validate(EMPTY_CONTACT);

const BLANKS: readonly Blank[] = [
  { field: "name", type: "text", autoComplete: "name" },
  { field: "email", type: "email", autoComplete: "email", ltr: true },
  { field: "phone", type: "tel", autoComplete: "tel", ltr: true },
  { field: "subject", type: "text" },
  { field: "message", textarea: true, wide: true },
];

export function ContactForm({ dict }: { dict: Dict }) {
  const t = dict.contact.form;
  const uid = useId();

  const [values, setValues] = useState<ContactValues>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");

  /* So an invalid submit moves the caret to the first blank that needs a
     correction, rather than announcing an error the writer has to hunt for. */
  const controls = useRef<
    Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});

  function set(field: ContactField, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));

    /* A correction clears its own message as it is typed; leaving one printed
       under a blank that is now valid is how a form starts lying. */
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    /* Without EmailJS credentials there is no send path at all — this is a
       static export and there is no server behind it. The control below is a
       mailto: link in that case, and this catches the other way a form can be
       submitted: Enter from inside a blank. Swallowing it would leave the
       writer pressing Enter at a form that does nothing, which is the exact
       silent failure the mailto: fallback exists to prevent, so the implicit
       submit takes the same route the visible control does. */
    if (!CONTACT_CONFIGURED) {
      window.location.href = mailtoHref;
      return;
    }

    const found = validate(values);

    /* flushSync, not a bare setErrors: React batches state from an event
       handler and commits after the handler returns, so a plain setErrors()
       followed by focus() moves the caret to a control that does not yet carry
       `aria-describedby` — the correction is computed at focus time, and the
       message would be printed on screen and announced to nobody. Committing
       first is what makes the error audible as well as visible. */
    flushSync(() => setErrors(found));

    if (!isValid(found)) {
      setStatus("idle");
      const first = CONTACT_FIELDS.find((field) => found[field]);
      if (first) controls.current[first]?.focus();
      return;
    }

    setStatus("sending");
    try {
      await sendContact(values);
      setStatus("sent");
      setValues(EMPTY_CONTACT);
    } catch {
      setStatus("failed");
    }
  }

  /**
   * The degraded control. It carries what has been written into the blanks over
   * to the visitor's own mail client, so the coupon is never a dead form — and
   * every line of the body is a dictionary label, not copy invented here.
   */
  const mailtoHref = (() => {
    const lines = [
      values.name.trim() && `${t.name}: ${values.name.trim()}`,
      values.phone.trim() && `${t.phone}: ${values.phone.trim()}`,
      values.message.trim(),
    ].filter(Boolean);

    const query = [
      values.subject.trim() && `subject=${encodeURIComponent(values.subject.trim())}`,
      lines.length > 0 && `body=${encodeURIComponent(lines.join("\n\n"))}`,
    ].filter(Boolean);

    return `mailto:${SITE.email}${query.length > 0 ? `?${query.join("&")}` : ""}`;
  })();

  const statusText =
    status === "sending"
      ? t.sending
      : status === "sent"
        ? t.success
        : status === "failed"
          ? t.error
          : "";

  return (
    <form className={s.form} onSubmit={handleSubmit} noValidate>
      {BLANKS.map((blank) => {
        const { field } = blank;
        const id = `${uid}-${field}`;
        const errorId = `${id}-error`;
        const errorKey = errors[field];

        const shared = {
          id,
          name: field,
          value: values[field],
          className: cn(s.control, blank.ltr && s.ltrControl),
          dir: blank.ltr ? ("ltr" as const) : undefined,
          "aria-invalid": errorKey ? true : undefined,
          "aria-describedby": errorKey ? errorId : undefined,
          /* `aria-required` rather than the `required` attribute: the form is
             noValidate, and the native flag additionally pulls in the UA's own
             invalid styling — a red glow is outside this palette. */
          "aria-required": REQUIRED[field] ? true : undefined,
        };

        return (
          <div
            key={field}
            className={cn(s.field, blank.wide && s.wide)}
            data-invalid={errorKey ? "true" : undefined}
          >
            {/* A real <label>, always — never a placeholder doing a label's
                job, and never a label that floats away once it is needed. */}
            <label className={s.label} htmlFor={id}>
              {t[field]}
            </label>

            {blank.textarea ? (
              <textarea
                {...shared}
                ref={(node) => {
                  controls.current[field] = node;
                }}
                className={cn(shared.className, s.message)}
                rows={5}
                onChange={(event) => set(field, event.target.value)}
              />
            ) : (
              <input
                {...shared}
                ref={(node) => {
                  controls.current[field] = node;
                }}
                type={blank.type ?? "text"}
                autoComplete={blank.autoComplete}
                onChange={(event) => set(field, event.target.value)}
              />
            )}

            {/* Tied to its own blank by aria-describedby, and printed in amber
                TEXT (4.75:1) rather than red — red is outside the palette, and
                a 2px stroke on its own would make colour the only signal. */}
            {errorKey ? (
              <span className={s.error} id={errorId}>
                {t.errors[errorKey]}
              </span>
            ) : null}
          </div>
        );
      })}

      <div className={s.foot}>
        {/* Announced where it happens, never as a toast in a corner. The region
            is always in the DOM, so the first message is an update to an
            existing live region rather than a newly inserted one — which some
            screen readers do not announce at all. */}
        <p
          className={cn(
            s.status,
            status === "sent" && s.statusDone,
            status === "failed" && s.statusFail,
          )}
          aria-live="polite"
        >
          {statusText}
        </p>

        {CONTACT_CONFIGURED ? (
          <button
            className={cn("btn btn-navy", s.submit)}
            type="submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? t.sending : t.submit}
          </button>
        ) : (
          <a className={cn("btn btn-navy", s.submit)} href={mailtoHref}>
            {t.submit}
          </a>
        )}
      </div>
    </form>
  );
}
