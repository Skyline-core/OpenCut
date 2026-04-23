/**
 * True when the web bundle was built for the Capacitor Android static export
 * (`OPENCUT_ANDROID_STATIC=1` + `NEXT_PUBLIC_OPENCUT_ANDROID_STATIC=1` at build time).
 * No server routes exist in that bundle; avoid calling `/api/*`.
 */
export function isOfflineAndroidBundle(): boolean {
	return process.env.NEXT_PUBLIC_OPENCUT_ANDROID_STATIC === "1";
}

/** Canonical site for routes omitted from the static APK bundle (e.g. marketing blog). */
const OFFLINE_FALLBACK_ORIGIN = "https://opencut.app";

/**
 * In the static APK, some marketing routes are not shipped. Point those links at the
 * public web app so navigation is not a silent 404.
 */
export function resolvePublicHref(path: string): {
	href: string;
	external: boolean;
} {
	if (path.startsWith("http://") || path.startsWith("https://")) {
		return { href: path, external: true };
	}

	const normalized = path.startsWith("/") ? path : `/${path}`;

	if (!isOfflineAndroidBundle()) {
		return { href: normalized, external: false };
	}

	if (normalized === "/blog" || normalized.startsWith("/blog/")) {
		return {
			href: `${OFFLINE_FALLBACK_ORIGIN}${normalized}`,
			external: true,
		};
	}

	return { href: normalized, external: false };
}
