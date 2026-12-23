"use client";

import { useEffect, useState } from "react";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

const RESEND_SECONDS = 30;

/** Email verification for the enquiry forms: send a code, then submit it with the form. */
export function useEmailCode(email: string) {
  const [sent, setSent] = useState<{ email: string; token: string } | null>(null);
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const address = email.trim();

  return {
    // Editing the email after a code was sent means verifying the new address.
    isSent: sent !== null && sent.email === address,
    email: address,
    code,
    wait,
    setCode,
    proof: { code, codeToken: sent?.token ?? "" },
    async send() {
      const response = await fetch("/api/enquiry/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.token) {
        throw new Error(data.error || "We couldn't send the code. Please try again.");
      }
      setSent({ email: address, token: data.token });
      setCode("");
      setWait(RESEND_SECONDS);
    },
    reset() {
      setSent(null);
      setCode("");
      setWait(0);
    },
  };
}

export function EmailCodeField({
  id,
  verification,
  onResend,
  disabled,
  compact = false,
}: {
  id: string;
  verification: ReturnType<typeof useEmailCode>;
  onResend: () => void;
  disabled: boolean;
  compact?: boolean;
}) {
  const { email, code, wait, setCode, reset } = verification;
  const linkClass =
    "underline underline-offset-4 transition-colors hover:text-white disabled:no-underline disabled:opacity-60";

  return (
    <div
      className={cn(
        "rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-zinc-400",
        compact ? "space-y-2 p-3 text-[11px]" : "space-y-3 p-4 text-sm"
      )}
    >
      <label htmlFor={id} className="block">
        Enter the 6-digit code we sent to{" "}
        <span className="break-all font-medium text-white">{email}</span>
      </label>
      <input
        id={id}
        autoFocus
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        title="6-digit code"
        maxLength={6}
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="h-11 w-full max-w-[180px] rounded-md border border-white/10 bg-white/[0.03] px-3 font-mono text-lg tracking-[0.3em] text-white placeholder:text-zinc-700 focus-visible:border-white/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/10"
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <button type="button" onClick={onResend} disabled={disabled || wait > 0} className={linkClass}>
          {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
        </button>
        <button type="button" onClick={reset} disabled={disabled} className={linkClass}>
          Change email
        </button>
        <a
          href={whatsappUrl("Hi Somanath, I want to discuss a project.")}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          No code? Use WhatsApp
        </a>
      </div>
      <p>It can take a minute. Check spam too. The code works for 10 minutes.</p>
    </div>
  );
}
