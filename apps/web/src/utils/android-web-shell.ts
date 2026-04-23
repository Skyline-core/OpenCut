/** Any Android browser or embedded WebView (UA-based). */
export function isAndroidOs(): boolean {
	if (typeof navigator === "undefined") {
		return false;
	}
	return /Android/i.test(navigator.userAgent);
}

/**
 * True when running inside the Capacitor Android app or a typical Android System WebView
 * (not Chrome Custom Tabs / standalone Chrome).
 */
export function isAndroidWebShell(): boolean {
	if (typeof window === "undefined" || typeof navigator === "undefined") {
		return false;
	}

	if (!isAndroidOs()) {
		return false;
	}

	const isCapacitor = "Capacitor" in window;
	const isWebView =
		/\bwv\b/.test(navigator.userAgent) ||
		/Version\/[\d.]+ Chrome\/[\d.]+ Mobile/i.test(navigator.userAgent);

	return isCapacitor || isWebView;
}
