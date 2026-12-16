"use client";

import { useEffect, useRef, useState } from "react";
import { bigButton, quietButton } from "@/components/RoundShell";

export function ShareButton({ text, quiet }: { text: string; quiet?: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const reset = useRef(0);
  useEffect(() => () => clearTimeout(reset.current), []);

  async function share() {
    if (navigator.share) {
      await navigator.share({ text }).catch(() => {}); // cancelling is not an error
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      clearTimeout(reset.current);
      setStatus("copied");
      reset.current = window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      clearTimeout(reset.current);
      setStatus("failed");
    }
  }

  const copied = status === "copied";
  return (
    <>
      <button type="button" className={quiet ? quietButton : bigButton} onClick={share} aria-label="Share result">
        <span key={String(copied)} className="share-label" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
            {copied ? (
              <path className="copy-check" pathLength="1" d="m4 12 5 5L20 6" />
            ) : (
              <path d="M12 15V3m-5 5 5-5 5 5M5 12H4v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7h-1" />
            )}
          </svg>
          {copied ? "Copied" : "Share result"}
        </span>
      </button>
      <div role="status" className={status === "failed" ? "text-center text-xs text-muted" : "sr-only"}>
        {copied && "Result on clipboard"}
        {status === "failed" && "Could not copy"}
      </div>
      {status === "failed" && (
        <textarea readOnly rows={4} value={text} className="w-full border border-line p-3 text-sm" onFocus={(e) => e.currentTarget.select()} />
      )}
    </>
  );
}
