"use client";

import { useId, useState, type FormEvent } from "react";
import { id as copy } from "@/content/id";

type Status = "idle" | "submitting" | keyof typeof copy.notify.messages;

/** "Notify me" form: posts to /api/notify. `website` is a honeypot people never see. */
export function NotifyForm() {
  const [status, setStatus] = useState<Status>("idle");
  const inputId = useId();
  const hintId = useId();
  const messageId = useId();
  const isError = status !== "idle" && status !== "submitting" && status !== "ok";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("submitting");
    try {
      const response = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website") }),
      });
      const body = (await response.json().catch(() => ({}))) as { result?: string };
      const result = body.result && body.result in copy.notify.messages ? (body.result as Status) : "unavailable";
      setStatus(result);
    } catch {
      setStatus("network");
    }
  }

  if (status === "ok") {
    return (
      <p role="status" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-success">
        {copy.notify.messages.ok}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <label htmlFor={inputId} className="text-sm font-medium">
        {copy.notify.label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder={copy.notify.placeholder}
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={`${hintId}${isError ? ` ${messageId}` : ""}`}
          className="h-11 w-full min-w-0 rounded-lg sm:flex-1 border border-line-strong bg-surface px-4 text-base text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus-visible:border-fg aria-invalid:border-danger"
        />
        {/* Honeypot: hidden from people and assistive tech, filled only by bots. */}
        <div aria-hidden="true" className="hidden">
          <label>
            {copy.notify.honeypot}
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="h-11 shrink-0 rounded-lg bg-fg px-5 text-sm font-semibold text-inverse transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === "submitting" ? copy.notify.submitting : copy.notify.submit}
        </button>
      </div>
      <p id={messageId} role="alert" className="text-sm text-danger empty:hidden">
        {isError ? copy.notify.messages[status] : ""}
      </p>
      <p id={hintId} className="text-xs text-fg-subtle">
        {copy.notify.privacy}
      </p>
    </form>
  );
}
