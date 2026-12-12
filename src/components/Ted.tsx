"use client";

import { useEffect, useId, useRef, useState } from "react";

export type TedState = "idle" | "loading" | "shipped" | "error" | "thinking" | "secret";
/** @deprecated alias kept for internal imports */
export type TedVariant = TedState;

const GRADIENTS: Record<TedState, [string, string, string]> = {
  idle: ["#ffd98a", "#f0b43c", "#c98b16"],
  loading: ["#ffd98a", "#f0b43c", "#c98b16"],
  shipped: ["#a4ecd0", "#5fd3a4", "#2f9f76"],
  error: ["#ffb7ab", "#f08a7c", "#c15c4e"],
  thinking: ["#ffd98a", "#f0b43c", "#c98b16"],
  secret: ["#dcc9ff", "#c4a8ff", "#8f6fd6"],
};
const ANTENNA: Record<TedState, string> = {
  idle: "#c98b16", loading: "#c98b16", shipped: "#2f9f76", error: "#c15c4e", thinking: "#c98b16", secret: "#8f6fd6",
};
const BODY: Record<TedState, string> = {
  idle: "#f0b43c", loading: "#f0b43c", shipped: "#5fd3a4", error: "#f08a7c", thinking: "#f0b43c", secret: "#c4a8ff",
};
const INK = "#17130a";

function Eyes({ glance }: { glance?: "look" | "dart" }) {
  const wrapCls = glance === "look" ? "ted-a-look" : glance === "dart" ? "ted-a-dart" : undefined;
  const eyes = (
    <>
      <g className="ted-a-eye">
        <circle cx={32} cy={41} r={4} fill={INK} />
        <circle cx={33.2} cy={39.8} r={1.3} fill="#fff" />
      </g>
      <g className="ted-a-eye">
        <circle cx={48} cy={41} r={4} fill={INK} />
        <circle cx={49.2} cy={39.8} r={1.3} fill="#fff" />
      </g>
    </>
  );
  return wrapCls ? <g className={wrapCls}>{eyes}</g> : <>{eyes}</>;
}

function Face({ state }: { state: TedState }) {
  if (state === "shipped") {
    return (
      <>
        <path d="M27 44l5-6 5 6M43 44l5-6 5 6" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M33 48V50a7 7 0 0 0 14 0V48" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      </>
    );
  }
  if (state === "error") {
    return (
      <>
        <path d="M28 37l8 8M36 37l-8 8M44 37l8 8M52 37l-8 8" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M32 54q4-4 8 0t8 0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </>
    );
  }
  if (state === "thinking") {
    return (
      <>
        <g transform="translate(3 -2)">
          <Eyes />
        </g>
        <path d="M35 53H45" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      </>
    );
  }
  if (state === "loading") {
    return (
      <>
        <Eyes glance="look" />
        <circle className="ted-a-dot" cx={34} cy={53} r={2.4} fill={INK} />
        <circle className="ted-a-dot" style={{ animationDelay: ".15s" }} cx={40} cy={53} r={2.4} fill={INK} />
        <circle className="ted-a-dot" style={{ animationDelay: ".3s" }} cx={46} cy={53} r={2.4} fill={INK} />
      </>
    );
  }
  if (state === "secret") {
    return (
      <>
        <Eyes glance="dart" />
        <circle cx={43} cy={53} r={2.8} fill="none" stroke={INK} strokeWidth={2.6} />
      </>
    );
  }
  // idle
  return (
    <>
      <Eyes />
      <path d="M33 48V50a7 7 0 0 0 14 0V48" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
    </>
  );
}

const CONFETTI: { x: string; y: string; r: string; delay: string; fill: string }[] = [
  { x: "-22px", y: "-30px", r: "220deg", delay: "0s", fill: "#f0b43c" },
  { x: "-10px", y: "-38px", r: "-160deg", delay: ".05s", fill: "#e4e4e7" },
  { x: "4px", y: "-42px", r: "200deg", delay: ".1s", fill: "#7cb4ff" },
  { x: "16px", y: "-36px", r: "-210deg", delay: ".15s", fill: "#c4a8ff" },
  { x: "26px", y: "-28px", r: "170deg", delay: ".2s", fill: "#f0b43c" },
  { x: "-30px", y: "-16px", r: "-190deg", delay: ".25s", fill: "#e4e4e7" },
];

const BODY_ANIM: Record<TedState, string> = {
  idle: "ted-a-bob",
  loading: "ted-a-bob2",
  shipped: "ted-a-jump",
  error: "ted-a-shake",
  thinking: "ted-a-tilt",
  secret: "ted-a-bob",
};
const CURSOR_ANIM: Record<TedState, string> = {
  idle: "ted-a-cur", loading: "ted-a-cur2", shipped: "ted-a-cur", error: "ted-a-cur3", thinking: "ted-a-cur", secret: "ted-a-cur",
};

/**
 * Ted — the UsteDev mascot. Animated inline SVG (CSS transform/opacity only).
 * Pause when off-screen via IntersectionObserver; reduced-motion handled in CSS.
 */
export function Ted({
  state = "idle",
  size = 120,
  className = "",
}: {
  state?: TedState;
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradId = `tedg-${state}-${uid}`;
  const [stops] = useState(() => GRADIENTS[state]);
  const rootRef = useRef<HTMLSpanElement>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setOffscreen(!entries[0]?.isIntersecting),
      { rootMargin: "120px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <span
      ref={rootRef}
      className={`ted-tilt inline-block ${offscreen ? "ted-off" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        role="img"
        aria-label={`Ted, ${state}`}
        className="ted-root block overflow-visible"
      >
        <defs>
          <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx={32} cy={30} r={50}>
            <stop offset={0} stopColor={stops[0]} />
            <stop offset={0.55} stopColor={stops[1]} />
            <stop offset={1} stopColor={stops[2]} />
          </radialGradient>
        </defs>

        <ellipse className={state === "shipped" ? "ted-a-sh" : undefined} cx={40} cy={75} rx={17} ry={3} fill="#000" opacity={0.35} />

        <g className={BODY_ANIM[state]}>
          <rect x={14} y={26} width={52} height={36} rx={18} fill={`url(#${gradId})`} />
          <path d="M22 58L20 71L36 61Z" fill={`url(#${gradId})`} />
          <ellipse cx={29} cy={34} rx={11} ry={4.5} fill="#fff" opacity={0.28} transform="rotate(-12 29 34)" />
          <rect x={14} y={26} width={52} height={36} rx={18} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={1.5} />
          <g className={state === "shipped" ? "ted-a-ant2" : "ted-a-ant"}>
            <path d="M44 26L48 18" stroke={ANTENNA[state]} strokeWidth={3} strokeLinecap="round" fill="none" />
            <rect className={CURSOR_ANIM[state]} x={46} y={10} width={7} height={9} rx={1.5} fill={BODY[state]} />
          </g>
          <Face state={state} />
        </g>

        {state === "thinking" && (
          <>
            <circle className="ted-a-th" cx={50} cy={70} r={1.8} fill="#a1a1a6" opacity={0} transform="translate(12 -46)" />
            <circle className="ted-a-th" style={{ animationDelay: ".4s" }} cx={50} cy={70} r={2.4} fill="#a1a1a6" opacity={0} transform="translate(16 -52)" />
            <circle className="ted-a-th" style={{ animationDelay: ".8s" }} cx={50} cy={70} r={3} fill="#a1a1a6" opacity={0} transform="translate(21 -60)" />
          </>
        )}

        {state === "shipped" &&
          CONFETTI.map((c, i) => (
            <rect
              key={i}
              className="ted-a-conf"
              style={{ "--x": c.x, "--y": c.y, "--r": c.r, animationDelay: c.delay } as React.CSSProperties}
              x={38}
              y={30}
              width={3.6}
              height={3.6}
              rx={0.8}
              fill={c.fill}
            />
          ))}
      </svg>
    </span>
  );
}

/** Header/auth lockup: Ted mark + wordmark. */
export function TedLogo({ size = 30, textSize = 17 }: { size?: number; textSize?: number }) {
  return (
    <span className="inline-flex items-center gap-[9px]">
      <Ted state="idle" size={size} />
      <span className="font-semibold tracking-[-0.02em] text-tx-strong" style={{ fontSize: textSize, lineHeight: 1 }}>
        UsteDev
      </span>
    </span>
  );
}
