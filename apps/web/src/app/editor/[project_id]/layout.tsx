import type { ReactNode } from "react";

/**
 * Required for `output: "export"`: pre-declare zero paths for this dynamic segment.
 * The Android APK uses `/editor?id=…`; desktop/web can still use `/editor/:id` via client routing.
 */
export function generateStaticParams(): { project_id: string }[] {
	return [];
}

export const dynamicParams = false;

export default function EditorProjectLayout({
	children,
}: {
	children: ReactNode;
}) {
	return children;
}
