"use client";

import { useEffect } from "react";

/**
 * Native-only: asks for notification permission, registers the device with
 * FCM and stores the token, and routes notification taps to their deep link.
 * On the web it renders nothing and imports no plugin code.
 */
export function NativePush({ authenticated }: { authenticated: boolean }) {
  useEffect(() => {
    if (!authenticated) return;
    let disposed = false;
    const removers: Array<() => void> = [];

    (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform() || disposed) return;
        const { PushNotifications } = await import("@capacitor/push-notifications");

        const perm = await PushNotifications.requestPermissions();
        if (perm.receive !== "granted") return;

        removers.push((await PushNotifications.addListener("registration", (token) => {
          window.localStorage.setItem("ustedev_push_token", token.value);
          fetch("/api/push/register", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ token: token.value, platform: Capacitor.getPlatform() }),
          }).catch(() => undefined);
        })).remove);

        removers.push((await PushNotifications.addListener("registrationError", () => {
          /* no Firebase config yet, or offline: nothing to do */
        })).remove);

        // Tap on a notification (app in background/closed): open the target.
        removers.push((await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
          const url = action.notification.data?.url;
          if (typeof url === "string" && url.startsWith("/")) window.location.assign(url);
        })).remove);

        // Foreground: stay quiet, the in-app bell already updates on refresh.
        removers.push((await PushNotifications.addListener("pushNotificationReceived", () => undefined)).remove);

        await PushNotifications.register();
      } catch {
        /* plugin missing or not native: ignore */
      }
    })();

    return () => {
      disposed = true;
      for (const remove of removers) remove();
    };
  }, [authenticated]);

  return null;
}

/** Native-only: unregisters the device token (called before signing out). */
export async function revokePushToken(): Promise<void> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform()) return;
    // The plugin has no getToken(); the registration listener stores it locally.
    const token = window.localStorage.getItem("ustedev_push_token");
    if (!token) return;
    await fetch("/api/push/revoke", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    }).catch(() => undefined);
    window.localStorage.removeItem("ustedev_push_token");
  } catch {
    /* ignore */
  }
}
