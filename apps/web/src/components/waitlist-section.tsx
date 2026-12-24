"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type FormState = "idle" | "submitting" | "success" | "duplicate" | "error";

export function WaitlistSection() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent) {
      setState("error");
      setMessage("Please confirm consent to receive DevHandoff updates.");
      return;
    }

    setState("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role: role || undefined, consent, website }),
      });

      const data = (await res.json().catch(() => null)) as
        | { status?: string; error?: { message?: string } }
        | null;

      if (res.status === 409) {
        setState("duplicate");
        setMessage("This email is already on the waitlist.");
        return;
      }

      if (!res.ok) {
        setState("error");
        setMessage(
          data?.error?.message ??
            (res.status === 404
              ? "The waitlist endpoint is not connected yet. It will be enabled in the database step."
              : "Could not save your signup. Please try again.")
        );
        return;
      }

      setState("success");
      setMessage("You are on the list. We will only email about DevHandoff updates.");
      setEmail("");
      setRole("");
      setConsent(false);
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 sm:p-8 card-elevated">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
              Early access
            </p>
            <h2 id="waitlist-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              Follow the build and pilot launch
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              DevHandoff is in planning. Leave your email to hear when the Figma plugin, extension, and CLI are ready to try.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="waitlist-email" className="block text-sm font-medium text-[var(--text)]">
                  Email address
                </label>
                <input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="waitlist-role" className="block text-sm font-medium text-[var(--text)]">
                  Role <span className="font-normal text-[var(--text-muted)]">(optional)</span>
                </label>
                <select
                  id="waitlist-role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)]"
                >
                  <option value="">Select role</option>
                  <option value="frontend">Frontend engineer</option>
                  <option value="designer">Product designer</option>
                  <option value="design-systems">Design systems</option>
                  <option value="fullstack">Full-stack engineer</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Spam honeypot — hidden from assistive tech and visual users */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="waitlist-website">Website</label>
              <input
                id="waitlist-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-2.5">
              <input
                id="waitlist-consent"
                name="consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
              />
              <label htmlFor="waitlist-consent" className="text-xs leading-relaxed text-[var(--text-muted)]">
                I agree to receive occasional emails about DevHandoff development and pilot availability. No spam, no third-party sharing, and you can unsubscribe anytime.
              </label>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={state === "submitting"}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {state === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Joining...
                  </>
                ) : (
                  "Join waitlist"
                )}
              </button>

              <p className="text-xs text-[var(--text-muted)]">
                See our draft <a href="/privacy" className="underline hover:text-[var(--text)]">privacy notice</a>.
              </p>
            </div>

            {message ? (
              <div
                role={state === "error" ? "alert" : "status"}
                className={`flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm ${
                  state === "success" || state === "duplicate"
                    ? "border-[var(--pass)]/30 bg-[var(--pass-soft)] text-[var(--pass)]"
                    : "border-[var(--fail)]/30 bg-[var(--fail-soft)] text-[var(--fail)]"
                }`}
              >
                {state === "success" || state === "duplicate" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{message}</span>
              </div>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
