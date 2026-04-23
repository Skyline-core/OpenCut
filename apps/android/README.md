# OpenCut Android shell

This package creates a native Android shell for OpenCut using Capacitor.

## Why this approach

- Reuses the current `apps/web` app immediately.
- Keeps business logic in `rust/` and shared web code while Android support matures.
- Lets you ship internal builds fast and then replace screens with native UI over time.

## Prerequisites

- Android Studio
- Android SDK (installed from Android Studio)
- Java 21+
- Bun 1.2+

## First-time setup

1. Install dependencies:

```bash
bun install
```

2. Install Android shell dependencies:

```bash
cd apps/android
bun install
```

3. Create native Android project files:

```bash
bun run android:add
```

## Run in development

1. Start the web app from repo root:

```bash
bun dev:web
```

2. In another terminal, from `apps/android`, sync and open Android Studio:

```bash
OPENCUT_APP_URL=http://10.0.2.2:3000 bun run android:sync
bun run android:open
```

`10.0.2.2` is Android emulator's localhost mapping to your host machine.

## Notes

- Current web editor still shows a "Desktop only" gate on small screens.
- This shell is the starting point; responsive/mobile-specific UI work is required for a production Android UX.

## Build an APK without external server

This mode packages static web assets into the APK, so the app does not depend on `bun dev:web`.

From `apps/android`:

```bash
bun run android:build:apk
```

Generated APK path:

`apps/android/android/app/build/outputs/apk/debug/app-debug.apk`

What this command does:

- builds a static Android web bundle from `apps/web` (cleans `.next` first to avoid stale route types)
- temporarily excludes server-only routes (`app/api`, `rss.xml`), metadata routes that break `output: "export"` (`app/robots.ts`, `app/sitemap.ts`), the marketing blog (`app/blog`), and the dynamic editor segment (`app/editor/[project_id]`) during static export — the APK uses `/editor?id=…` instead
- sets `NEXT_PUBLIC_OPENCUT_ANDROID_STATIC=1` so the client skips `/api/*` calls that do not exist offline
- copies output to `apps/android/www`
- syncs Capacitor in offline mode (no `server.url`)
- runs Gradle `assembleDebug`
