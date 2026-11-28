import type { Dict } from "@/dictionaries/types";

/**
 * Contact form logic, kept free of React and of copy.
 *
 * `validate` returns dictionary KEYS, not messages, so the same rules produce
 * Arabic errors on the Arabic page without this file knowing either language.
 */

export const CONTACT_FIELDS = ["name", "email", "phone", "subject", "message"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

export type ContactValues = Record<ContactField, string>;

export type ErrorKey = keyof Dict["contact"]["form"]["errors"];
export type ContactErrors = Partial<Record<ContactField, ErrorKey>>;

export const EMPTY_CONTACT: ContactValues = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

/**
 * Deliberately permissive. Client-side email validation exists to catch typos,
 * not to enforce RFC 5322 — a stricter pattern rejects real addresses
 * (apostrophes, new TLDs, plus-addressing) and there is no server here to be
 * protected by it. `type="email"` on the input does the browser-native half.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (!values.name.trim()) errors.name = "name";

  if (!values.email.trim()) errors.email = "email";
  else if (!EMAIL.test(values.email.trim())) errors.email = "emailInvalid";

  if (!values.message.trim()) errors.message = "message";

  /* phone and subject are optional — the dictionary has no error key for them. */
  return errors;
}

export function isValid(errors: ContactErrors): boolean {
  return Object.keys(errors).length === 0;
}

/**
 * Used by the callback dialog, where the phone number is the only field.
 * Counts digits rather than matching a shape — a leading +, spaces and
 * dashes are all legitimate, and a real number has at least a few digits
 * whatever punctuation surrounds them.
 */
export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 6 && digits.length <= 15;
}

/**
 * EmailJS config. All three values are NEXT_PUBLIC_ and inlined into the client
 * bundle at build time — that is inherent to EmailJS, not a leak: the key is
 * designed to be public and is restricted by the domain allowlist in the EmailJS
 * dashboard, which is the control that actually matters.
 *
 * The old site hardcoded service_gwdgjge / template_f4y3kaw / knE8Uzpq_5-EwbADs
 * directly in source and pushed them to a repo. Those must be rotated AND the
 * allowlist set to rakeezsolutions.com, or the account is an open spam relay.
 */
const CONFIG = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
};

/** False when the env is unset, so the form can degrade to mailto: instead of
 *  presenting a Send button that silently fails. */
export const CONTACT_CONFIGURED = Boolean(
  CONFIG.serviceId && CONFIG.templateId && CONFIG.publicKey,
);

/**
 * Parameter names are checked against the actual EmailJS template body
 * (confirmed 2026-11-25), which renders {{name}}, {{time}} and {{message}} —
 * NOT {{from_name}}/{{from_email}} as an earlier version of this comment
 * assumed. Both naming schemes are sent: the body needs the first set, and
 * the template's own Settings tab (Reply-To, To Email) may still reference
 * the second — EmailJS ignores whichever set it has no placeholder for, so
 * sending both is free. `phone` and `subject` are included too, ready for
 * the day the template body has a place to show them; see the note on
 * BookDialog about adding one.
 */
export async function sendContact(values: ContactValues): Promise<void> {
  if (!CONTACT_CONFIGURED) throw new Error("EmailJS is not configured");

  /* Imported here rather than at module scope so the SDK is fetched on first
     submit, not on page load. It is ~14KB gzipped that most visitors never need. */
  const { default: emailjs } = await import("@emailjs/browser");

  await emailjs.send(
    CONFIG.serviceId!,
    CONFIG.templateId!,
    {
      name: values.name.trim(),
      from_name: values.name.trim(),
      email: values.email.trim(),
      from_email: values.email.trim(),
      time: new Date().toLocaleString(),
      phone: values.phone.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    },
    CONFIG.publicKey!,
  );
}
