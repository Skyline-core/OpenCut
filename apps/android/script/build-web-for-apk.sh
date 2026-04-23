#!/usr/bin/env bash
set -euo pipefail

# Build apps/web as static HTML for embedding in the Capacitor APK.
# Some App Router features conflict with output: "export"; we temporarily
# move those files aside (api, rss, robots, sitemap, marketing blog).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ANDROID="$(cd "$SCRIPT_DIR/.." && pwd)"
WEB="$(cd "$ANDROID/../web" && pwd)"
TMP="$WEB/src/app/__android_tmp"

rm -rf "$ANDROID/www"
mkdir -p "$ANDROID/www"
rm -rf "$WEB/.next"
mkdir -p "$TMP"

restore() {
	if [[ -d "$TMP/api" ]]; then mv "$TMP/api" "$WEB/src/app/api"; fi
	if [[ -d "$TMP/rss.xml" ]]; then mv "$TMP/rss.xml" "$WEB/src/app/rss.xml"; fi
	if [[ -f "$TMP/robots.ts" ]]; then mv "$TMP/robots.ts" "$WEB/src/app/robots.ts"; fi
	if [[ -f "$TMP/sitemap.ts" ]]; then mv "$TMP/sitemap.ts" "$WEB/src/app/sitemap.ts"; fi
	if [[ -d "$TMP/blog" ]]; then mv "$TMP/blog" "$WEB/src/app/blog"; fi
	if [[ -d "$TMP/editor_project_id" ]]; then mv "$TMP/editor_project_id" "$WEB/src/app/editor/[project_id]"; fi
	rmdir "$TMP" 2>/dev/null || true
}

trap restore EXIT

if [[ -d "$WEB/src/app/api" ]]; then mv "$WEB/src/app/api" "$TMP/api"; fi
if [[ -d "$WEB/src/app/rss.xml" ]]; then mv "$WEB/src/app/rss.xml" "$TMP/rss.xml"; fi
if [[ -f "$WEB/src/app/robots.ts" ]]; then mv "$WEB/src/app/robots.ts" "$TMP/robots.ts"; fi
if [[ -f "$WEB/src/app/sitemap.ts" ]]; then mv "$WEB/src/app/sitemap.ts" "$TMP/sitemap.ts"; fi
# Marketing blog uses /blog/[slug]; Turbopack + output:export can still fail here. Not needed in APK.
if [[ -d "$WEB/src/app/blog" ]]; then mv "$WEB/src/app/blog" "$TMP/blog"; fi
# Dynamic /editor/[project_id] is a client page; output:export requires generateStaticParams on the page.
# APK uses /editor?id=… (static editor/page.tsx). Exclude this segment for the offline bundle only.
if [[ -d "$WEB/src/app/editor/[project_id]" ]]; then mv "$WEB/src/app/editor/[project_id]" "$TMP/editor_project_id"; fi

cd "$WEB"
NODE_ENV=production OPENCUT_ANDROID_STATIC=1 NEXT_PUBLIC_OPENCUT_ANDROID_STATIC=1 bun run build

cp -R "$WEB/out/." "$ANDROID/www/"
