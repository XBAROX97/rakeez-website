"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Room } from "livekit-client";

import { Code } from "@/components/type/Code";
import type { Dict } from "@/dictionaries/types";
import { cn } from "@/lib/cn";
import {
  formatElapsed,
  mintVoiceGrant,
  VoiceError,
  type VoiceFailure,
} from "@/lib/voice";

import s from "./CallCard.module.css";

/* ---------------------------------------------------------------------------
 * THE CALL CARD — a spoken line to the agent, bound in beside the reply card.
 *
 * The old site put this behind a 64px orange circle with a gradient, three
 * stacked `animate-ping` rings and a 30px shadow. That is the single most
 * templated element an agency site can ship, and every part of it is banned
 * here — zero radius, zero shadows, and motion spent four times in the whole
 * document. So the affordance is the same one the reply card already
 * established: a small ruled card in the corner, apparatus type, the amber
 * appearing once as a 2px rule along its head.
 *
 * State is carried by the card's GROUND, not by animation. A live call inverts
 * the whole card onto the brand yellow — the highest-contrast surface on the
 * site at 11.87:1 — which is the one place this component spends boldness.
 *
 * "use client" buys the four-state machine and the media session, nothing else.
 * There is no scroll reveal here and no IntersectionObserver: this is content,
 * and content in this build never waits for JavaScript to become visible.
 * ------------------------------------------------------------------------- */

type State = "idle" | "connecting" | "live" | "failed";

/**
 * A refused microphone is not a broken site, and it must not read as one. The
 * browser reports it as a DOMException whose `name` is the only stable part —
 * the message is localised by the UA and differs per engine — so the name is
 * what gets mapped, and everything unrecognised falls through to the generic
 * key rather than being guessed at.
 */
function readFailure(error: unknown): VoiceFailure {
  if (error instanceof VoiceError) return error.key;
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "NotFoundError" || name === "SecurityError") {
    return "mic";
  }
  return "failed";
}

/**
 * Five hairlines at the heights of a spoken waveform.
 *
 * Drawn here rather than imported: the brief bans icon libraries and emoji, and
 * one inline path costs less than a request. Decorative — the card already
 * carries a text label, so this is `aria-hidden` and adds nothing to the
 * accessible name.
 *
 * Five <line>s where this began as one <path>. The geometry is identical; the
 * reason for the split is that a path is a single element and the live state
 * needs five bars moving on five different delays. `data-motion` goes on each
 * bar rather than on the <svg>, because globals.css disables motion by that
 * attribute on the ANIMATED element, and the animation runs on the bars.
 */
function Waveform() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={s.wave}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <line className={s.bar} data-motion="" x1="1.5" y1="6.5" x2="1.5" y2="9.5" />
      <line className={s.bar} data-motion="" x1="5" y1="3.5" x2="5" y2="12.5" />
      <line className={s.bar} data-motion="" x1="8.5" y1="1.5" x2="8.5" y2="14.5" />
      <line className={s.bar} data-motion="" x1="12" y1="4.5" x2="12" y2="11.5" />
      <line className={s.bar} data-motion="" x1="15.5" y1="6.5" x2="15.5" y2="9.5" />
    </svg>
  );
}

export function CallCard({ dict }: { dict: Dict }) {
  const t = dict.voice;

  const [state, setState] = useState<State>("idle");
  const [failure, setFailure] = useState<VoiceFailure>("failed");
  const [elapsed, setElapsed] = useState(0);

  const roomRef = useRef<Room | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sinkRef = useRef<HTMLDivElement>(null);

  /* An unmount mid-connect would otherwise land a setState on a component that
     no longer exists — the connect path has three awaits, and a visitor who
     navigates during them is ordinary, not exceptional. */
  const aliveRef = useRef(true);

  const teardown = useCallback(async () => {
    abortRef.current = null;

    /* Cleared BEFORE disconnect, deliberately: disconnecting fires
       RoomEvent.Disconnected, whose handler checks this ref and stands down
       when it no longer matches. Without that, tearing down after a failure
       would set "idle" a tick after we set "failed", and the card would report
       success at the exact moment it broke. */
    const room = roomRef.current;
    roomRef.current = null;

    if (room) {
      try {
        await room.disconnect();
      } catch {
        /* Already gone. Nothing left to release. */
      }
    }

    const sink = sinkRef.current;
    while (sink?.firstChild) sink.removeChild(sink.firstChild);
  }, []);

  useEffect(() => {
    return () => {
      aliveRef.current = false;
      void teardown();
    };
  }, [teardown]);

  /* The clock runs off a start timestamp rather than an accumulating counter:
     an interval that is throttled in a background tab would otherwise under-
     count, and the caller would come back to a call that claims to be younger
     than it is. */
  useEffect(() => {
    if (state !== "live") return;

    const started = Date.now();
    setElapsed(0);

    const id = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - started) / 1000));
    }, 1000);

    return () => window.clearInterval(id);
  }, [state]);

  const start = useCallback(async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setState("connecting");

    try {
      const grant = await mintVoiceGrant(controller.signal);
      if (controller.signal.aborted) return;

      /* Imported here, not at module scope: livekit-client is a few hundred
         kilobytes that most visitors never need, and the whole point of a
         static export is that the first paint is cheap. Same reasoning as the
         EmailJS import in lib/contact.ts. */
      const { Room, RoomEvent, Track } = await import("livekit-client");
      if (controller.signal.aborted) return;

      const room = new Room();
      roomRef.current = room;

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind !== Track.Kind.Audio) return;
        const element = track.attach();
        element.autoplay = true;
        sinkRef.current?.appendChild(element);
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        for (const element of track.detach()) element.remove();
      });

      /* The agent can end the call from its side, and the room can drop. Both
         arrive here, so the card returns to idle without the visitor having to
         press anything. */
      room.on(RoomEvent.Disconnected, () => {
        if (roomRef.current !== room) return;
        roomRef.current = null;
        if (aliveRef.current) setState("idle");
      });

      await room.connect(grant.url, grant.token);

      if (controller.signal.aborted) {
        await teardown();
        return;
      }

      /* Publishing the microphone is what makes this a conversation rather
         than a broadcast. It is also the step that can be refused. */
      await room.localParticipant.setMicrophoneEnabled(true);

      if (!aliveRef.current) return;
      setState("live");
    } catch (error) {
      await teardown();
      if (!aliveRef.current) return;
      setFailure(readFailure(error));
      setState("failed");
    }
  }, [teardown]);

  const stop = useCallback(async () => {
    abortRef.current?.abort();
    await teardown();
    if (aliveRef.current) setState("idle");
  }, [teardown]);

  /* One control for every state, so there is never a second button to find and
     never a disabled control to wonder about. Pressing during "connecting"
     cancels — a connect that hangs must not trap the visitor in a state whose
     only exit is a page reload. */
  function handleClick() {
    if (state === "idle" || state === "failed") void start();
    else void stop();
  }

  /* WHAT IS HAPPENING. This is the half the caller cannot otherwise verify —
     a microphone was granted and then the page went quiet, and "End Call" as a
     resting label answers a question nobody asked. "Connected" answers the one
     they did. */
  const stateLabel =
    state === "connecting"
      ? t.connecting
      : state === "live"
        ? t.connected
        : state === "failed"
          ? t.errors[failure]
          : t.call;

  /* WHAT A PRESS WOULD DO. Only the two live-ish states can be interrupted, and
     they are exactly the states that take the red ground — colour and words
     arrive together or the red is decoration. */
  const stoppable = state === "connecting" || state === "live";
  const actionLabel = state === "connecting" ? t.cancel : t.end;

  return (
    <>
      <button
        type="button"
        className={s.card}
        data-state={state}
        /* The accessible name is the ACTION and never changes on hover. A name
           that depended on the pointer would be unreachable by keyboard and
           would re-announce the control on every mouse pass. */
        aria-label={stoppable ? actionLabel : t.call}
        onClick={handleClick}
      >
        <Waveform />

        <span className={cn(s.labels, stoppable && s.swap)}>
          {/* The live region is the STATE alone. Transitions are announced
              once, where they happen; the hover swap below sits outside it, so
              a pointer passing over the card can never speak. */}
          <span className={cn("apparatus", s.label, s.state)} aria-live="polite">
            {stateLabel}
          </span>

          {/* Pointer and keyboard-focus affordance only — aria-hidden because
              aria-label already carries this exact word, and announcing both
              would read the same instruction twice. */}
          {stoppable ? (
            <span className={cn("apparatus", s.label, s.action)} aria-hidden="true">
              {actionLabel}
            </span>
          ) : null}
        </span>

        {/* aria-hidden on purpose. A clock that changes every second inside the
            button's accessible name would re-announce the control once a second
            for a screen reader — the elapsed time is a glanceable quantity, not
            something to be read aloud. */}
        {state === "live" ? (
          <Code className={s.timer} aria-hidden="true">
            {formatElapsed(elapsed)}
          </Code>
        ) : null}
      </button>

      {/* Where the agent's voice is attached. Kept out of the button so a
          re-render of the label can never take the audio element with it. */}
      <div ref={sinkRef} className={s.sink} aria-hidden="true" />
    </>
  );
}
