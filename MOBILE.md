# UsteDev native app (Capacitor)

The native app is a thin shell: it loads the hosted Next.js app from `https://ustedev.tech`
inside a Capacitor WebView, and adds native push, share sheet and haptics.

There is intentionally **no `output: 'export'`** in `next.config.ts`. The app relies on
server rendering, route handlers and Appwrite server access, so it cannot be statically
exported; `server.url` in `capacitor.config.ts` points the WebView at the hosted site
instead. The web deployment on Vercel stays the primary experience.

## Layout

- `capacitor.config.ts` - app id `tech.ustedev.app`, app name `UsteDev`, `server.url`
- `android/` - generated Android project (commit it; build output is gitignored)
- `src/components/NativePush.tsx` - registers the device token, routes notification taps, revokes on logout
- `src/server/push.ts` - FCM HTTP v1 sender (no-op until configured)
- `scripts/migrate-push-devices.mjs` - `push_devices` table migration

## Build an APK

Requirements: JDK 17+ and the Android SDK (`ANDROID_HOME` or `android/local.properties`).

```
npm install
npm run cap:sync        # copy config + plugins into android/
npm run android:debug   # debug APK
```

APK: `android/app/build/outputs/apk/debug/app-debug.apk`

For a shareable/Play-ready build use `npm run android:release` with a signing config
(see "Signing" below). Install on a connected device with
`adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.

### Live reload during development

```
$env:CAP_SERVER_URL = "http://192.168.1.20:3000"   # your machine's LAN IP
npm run cap:sync
npm run android:debug
```

`cleartext` is enabled automatically for `http://` URLs. Use the production URL for
normal builds.

## Push notifications

The code is complete; the Firebase credentials are the only manual step.

1. Create a Firebase project, add an Android app with package name `tech.ustedev.app`,
   and download `google-services.json` into `android/app/`.
   The Gradle plugin is applied automatically when that file exists.
2. In Vercel add `FCM_SERVICE_ACCOUNT_JSON` (Project settings -> Service accounts ->
   Generate private key, the JSON on one line) and redeploy. Without it pushes are a
   silent no-op.
3. Add the `push_devices` table once: `node scripts/migrate-push-devices.mjs`.
4. Rebuild the APK (`npm run android:debug`).

On launch the app asks for notification permission, registers with FCM and stores the
token via `POST /api/push/register`. Signing out revokes it. Notification taps open the
deep link (`/post/<id>#comment-<id>`, `/secrets/<id>`, `/u/<username>`).

iOS needs a Mac with Xcode: `npx cap add ios`, then drop `GoogleService-Info.plist` in
`ios/App/App/` and upload an APNs key in Firebase.

## Signing (Play Store)

Generate a keystore and reference it from `android/key.properties` (never commit it):

```
keytool -genkey -v -keystore ustedev-release.keystore -alias ustedev -keyalg RSA -keysize 2048 -validity 10000
```

Then add a `signingConfigs.release` block in `android/app/build.gradle` reading that file.
An unsigned debug APK is fine for testing; the store requires a signed release.

## Notes

- The WebView shares the hosted app's cookies, so login works exactly like the website.
- The web app's service worker stays active inside the shell, giving the existing offline behaviour.
- Icons and splash screens are generated from `public/icon-512.png`.
