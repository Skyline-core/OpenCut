import { Suspense, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

/**
 * `useSearchParams()` in `editor/page.tsx` must be under Suspense for static export
 * prerender (Next.js requirement).
 */
function EditorSegmentFallback() {
	return (
		<div className="bg-background flex h-screen w-screen items-center justify-center">
			<div className="flex flex-col items-center gap-4">
				<Loader2 className="text-muted-foreground size-8 animate-spin" />
				<p className="text-muted-foreground text-sm">Opening editor…</p>
			</div>
		</div>
	);
}

export default function EditorLayout({ children }: { children: ReactNode }) {
	return <Suspense fallback={<EditorSegmentFallback />}>{children}</Suspense>;
}
