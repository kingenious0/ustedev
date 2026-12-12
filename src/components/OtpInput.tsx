"use client";

import { useRef } from "react";

export function OtpInput({
  value,
  onChange,
  label = "6-digit code",
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function setDigit(i: number, raw: string) {
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) {
      const next = value.split("");
      next[i] = "";
      onChange(next.join("").padEnd(6, " ").trim().replace(/\s/g, ""));
      // rebuild safely below
      const cleaned = (value.slice(0, i) + value.slice(i + 1)).padEnd(6, "");
      onChange(cleaned.slice(0, 6));
      refs.current[i]?.focus();
      return;
    }
    if (digits.length > 1) {
      // paste / autofill: fill from this box onwards
      const chars = value.padEnd(6, " ").split("");
      let pos = i;
      for (const d of digits) {
        if (pos >= 6) break;
        chars[pos++] = d;
      }
      onChange(chars.join("").replace(/\s/g, ""));
      refs.current[Math.min(pos, 5)]?.focus();
      return;
    }
    const chars = value.padEnd(6, " ").split("");
    chars[i] = digits;
    onChange(chars.join("").replace(/\s/g, ""));
    if (i < 5) refs.current[i + 1]?.focus();
  }

  return (
    <div className="flex gap-2.5" role="group" aria-label={label}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={value[i] ?? ""}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            e.preventDefault();
            const text = e.clipboardData.getData("text").replace(/[^\d]/g, "").slice(0, 6);
            if (text) {
              onChange(text.padEnd(Math.max(text.length, value.length), ""));
              refs.current[Math.min(text.length, 5)]?.focus();
            }
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={6}
          aria-label={`Digit ${i + 1}`}
          className={`w-[52px] h-[60px] text-center text-[24px] font-semibold text-tx-strong bg-canvas border rounded-btn focus:border-accent focus:outline-none transition-colors duration-state ${
            value[i] ? "border-line-emphasis" : "border-line-input"
          }`}
        />
      ))}
    </div>
  );
}
