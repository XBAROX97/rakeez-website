"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useId, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";
import { CONTACT_CONFIGURED, isValidPhone, sendContact } from "@/lib/contact";
import { interpolate } from "@/lib/interpolate";
import { cn } from "@/lib/cn";
import s from "./BookDialog.module.css";

type Status = "idle" | "sending" | "sent" | "failed";
type FieldErrors = { name?: boolean; phone?: boolean };

/**
 * "Book a consultation" opens this instead of a page or a WhatsApp redirect:
 * name and number, so the business can call the right person back. It sends
 * through the same EmailJS pipeline as the contact form — same service, same
 * inbox — with the phone number put in the subject line so it is visible
 * from a notification preview, not just inside the email body.
 */
export function BookDialog({ dict, className }: { dict: Dict; className?: string }) {
  const t = dict.callback;
  const f = dict.contact.form;
  const uid = useId();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");

  function reset(next: boolean) {
    setOpen(next);
    if (!next) {
      setStatus("idle");
      setErrors({});
    }
  }

  const mailtoHref = (() => {
    const subject = interpolate(t.emailSubject, { phone });
    const body = interpolate(t.emailMessage, { name, phone });
    return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  })();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found: FieldErrors = {
      name: !name.trim() ? true : undefined,
      phone: !isValidPhone(phone) ? true : undefined,
    };
    setErrors(found);
    if (found.name || found.phone) return;

    if (!CONTACT_CONFIGURED) {
      window.location.href = mailtoHref;
      return;
    }

    setStatus("sending");
    try {
      /* The phone number is this form's entire reason to exist, and the
         EmailJS template body (confirmed 2026-11-25) has no {{phone}}
         placeholder — it only renders {{name}}, {{time}}, {{message}}. The
         number is sent regardless (see lib/contact.ts) and is also baked
         into `message` below via interpolate(), so it reaches the inbox
         either way — a dedicated {{phone}} line in the template is a nice-
         to-have for scanning, not a requirement. */
      await sendContact({
        name: name.trim(),
        email: SITE.email,
        phone: phone.trim(),
        subject: interpolate(t.emailSubject, { phone: phone.trim() }),
        message: interpolate(t.emailMessage, { name: name.trim(), phone: phone.trim() }),
      });
      setStatus("sent");
      setName("");
      setPhone("");
    } catch {
      setStatus("failed");
    }
  }

  const statusText =
    status === "sending" ? t.sending : status === "sent" ? t.success : status === "failed" ? t.error : "";

  return (
    <Dialog.Root open={open} onOpenChange={reset}>
      <Dialog.Trigger asChild>
        <button type="button" className={className}>
          {dict.nav.cta}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content className={s.content}>
          <Dialog.Title className={s.title}>{t.title}</Dialog.Title>
          <Dialog.Description className={s.lede}>{t.lede}</Dialog.Description>

          <form className={s.form} onSubmit={handleSubmit} noValidate>
            <label className={s.label} htmlFor={`${uid}-name`}>
              {f.name}
            </label>
            <input
              id={`${uid}-name`}
              name="name"
              type="text"
              className={s.input}
              value={name}
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? `${uid}-name-error` : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
            />
            {errors.name ? (
              <span id={`${uid}-name-error`} className={s.error}>
                {f.errors.name}
              </span>
            ) : null}

            <label className={cn(s.label, s.phoneLabel)} htmlFor={`${uid}-phone`}>
              {t.phone}
            </label>
            <input
              id={`${uid}-phone`}
              name="phone"
              type="tel"
              dir="ltr"
              className={s.input}
              value={phone}
              placeholder={t.phonePlaceholder}
              autoComplete="tel"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? `${uid}-phone-error` : undefined}
              onChange={(event) => {
                setPhone(event.target.value);
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
            />
            {errors.phone ? (
              <span id={`${uid}-phone-error`} className={s.error}>
                {t.phoneInvalid}
              </span>
            ) : null}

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

            <button className={cn("btn btn-gold", s.submit)} type="submit" disabled={status === "sending"}>
              {status === "sending" ? t.sending : t.submit}
            </button>
          </form>

          <Dialog.Close className={s.close} aria-label={t.close}>
            <Icon name="close" size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
