import { createSign } from "node:crypto";
import { tables } from "./appwrite";

/**
 * FCM HTTP v1 push. Requires FCM_SERVICE_ACCOUNT_JSON (the Firebase service
 * account key, server-only). Without it everything is a silent no-op, so the
 * web app and the APK keep working before Firebase is configured.
 */

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

function serviceAccount(): ServiceAccount | null {
  const raw = process.env.FCM_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ServiceAccount;
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token;
  const now = Math.floor(Date.now() / 1000);
  const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const header = b64({ alg: "RS256", typ: "JWT" });
  const claims = b64({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  });
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(sa.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${header}.${claims}.${signature}` }),
  });
  if (!res.ok) throw new Error(`FCM token exchange failed (${res.status})`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

/** Sends a notification to every enabled device of a user. Never throws. */
export async function sendPushToUser(userId: string, payload: { title: string; body: string; url?: string }): Promise<void> {
  const sa = serviceAccount();
  if (!sa || !userId) return;
  try {
    const devices = await tables.pushDevices.list({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queries: (q: any) => [q.equal("user_id", userId), q.equal("enabled", true), q.limit(20)],
    });
    if (devices.rows.length === 0) return;
    const token = await accessToken(sa);
    await Promise.all(devices.rows.map(async (d) => {
      const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({
          message: {
            token: d.token,
            notification: { title: payload.title, body: payload.body.slice(0, 180) },
            data: payload.url ? { url: payload.url } : {},
            android: { priority: "high" },
            apns: { payload: { aps: { sound: "default" } } },
          },
        }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        // The app was uninstalled or the token rotated: forget the device.
        if (res.status === 404 || text.includes("UNREGISTERED") || text.includes("INVALID_ARGUMENT")) {
          await tables.pushDevices.delete(d.$id).catch(() => undefined);
        }
      }
    }));
  } catch {
    /* push is best-effort, never block or break the request */
  }
}

const TITLES: Record<string, string> = {
  reply: "New reply",
  secret_reply: "New anonymous reply",
  mention: "You were mentioned",
  collab_request: "Collab request",
  follow: "New follower",
  milestone: "Milestone",
  community_post: "New community post",
  secret_post: "New secret",
  admin_removed: "Content removed by moderation",
};

/** Resolves where a notification should open, then pushes it. Runs after the response. */
export async function pushForNotification(
  recipientId: string, type: string, targetType: string, targetId: string, preview: string,
): Promise<void> {
  const { getComment, getUserById } = await import("./repos");
  let url = "";
  try {
    if (targetType === "comment") {
      const c = await getComment(targetId);
      if (c) url = c.target_type === "post" ? `/post/${c.target_id}#comment-${c.$id}` : `/secrets/${c.target_id}#comment-${c.$id}`;
    } else if (targetType === "post") {
      url = `/post/${targetId}`;
    } else if (targetType === "secret") {
      url = `/secrets/${targetId}`;
    } else if (targetType === "user") {
      const u = await getUserById(targetId);
      if (u) url = `/u/${u.username}`;
    }
  } catch { /* link is optional */ }

  // Type-specific fallbacks.
  if (!url) {
    if (type === "secret_post") url = "/secrets";
    else if (type === "community_post" && targetType === "post") url = `/post/${targetId}`;
  }

  await sendPushToUser(recipientId, { title: TITLES[type] ?? "UsteDev", body: preview, url });
}
