"use client";

import { useEffect, useState } from "react";
import { isAndroidWebShell } from "@/utils/android-web-shell";

export function detectAndroidApp(): boolean {
	if (typeof window === "undefined") return false;
	return isAndroidWebShell();
}

export function useIsAndroidApp() {
	const [isAndroidApp, setIsAndroidApp] = useState(false);

	useEffect(() => {
		setIsAndroidApp(detectAndroidApp());
	}, []);

	return isAndroidApp;
}
