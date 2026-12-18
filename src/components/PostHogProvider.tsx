"use client";

import { useEffect, useRef } from "react";
import posthog from "posthog-js";

const POSTHOG_KEY =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ?? process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

let initialized = false;

/**
 * PostHog analytics (autocapture pageviews/clicks, dead clicks, heatmaps,
 * performance/web-vitals, exception tracking, and session replay).
 * Inert until NEXT_PUBLIC_POSTHOG_KEY (or NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN)
 * is set — locally in .env.local and in Vercel Production env.
 * No Vercel Web Analytics: PostHog covers it.
 */
export function PostHogProvider({
  userId,
  role,
}: {
  userId?: string | null;
  role?: string | null;
}) {
  const prevUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!POSTHOG_KEY || initialized) return;
    initialized = true;
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      ui_host: "https://us.posthog.com",
      defaults: "2025-05-24",
      person_profiles: "identified_only",
      autocapture: true,
      capture_pageview: "history_change",
      capture_pageleave: true,
      capture_dead_clicks: true,
      capture_heatmaps: true,
      enable_heatmaps: true,
      capture_performance: true,
      // Exception autocapture covers unhandled errors, rejections and console errors.
      capture_exceptions: true,
      enable_recording_console_log: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: ".ph-no-capture",
      },
      debug: process.env.NODE_ENV === "development",
    });
  }, []);

  useEffect(() => {
    if (!POSTHOG_KEY || !initialized) return;
    if (userId) {
      // Only ids/roles: usernames never enter analytics properties (anonymous-content privacy).
      posthog.identify(userId, { role: role ?? undefined });
      prevUserId.current = userId;
    } else if (prevUserId.current) {
      // Signed out since last render: detach events from the previous person.
      posthog.reset();
      prevUserId.current = null;
    }
  }, [userId, role]);

  return null;
}
