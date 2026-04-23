"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useEditor } from "@/hooks/use-editor";
import { EditorScreen } from "@/components/editor/editor-screen";

export default function StaticEditorPage() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const editor = useEditor();
	const [resolvedProjectId, setResolvedProjectId] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		const resolveProject = async () => {
			const queryProjectId = searchParams.get("id");
			if (queryProjectId) {
				if (!cancelled) setResolvedProjectId(queryProjectId);
				return;
			}

			const activeProject = editor.project.getActiveOrNull();
			if (activeProject) {
				if (!cancelled) setResolvedProjectId(activeProject.metadata.id);
				return;
			}

			const savedProjects = editor.project.getSavedProjects();
			if (savedProjects.length > 0) {
				if (!cancelled) setResolvedProjectId(savedProjects[0].id);
				return;
			}

			const createdId = await editor.project.createNewProject({ name: "New project" });
			if (cancelled) return;
			setResolvedProjectId(createdId);
			router.replace(`/editor?id=${createdId}`);
		};

		resolveProject();
		return () => {
			cancelled = true;
		};
	}, [editor.project, router, searchParams]);

	if (!resolvedProjectId) {
		return (
			<div className="bg-background flex h-screen w-screen items-center justify-center">
				<div className="flex flex-col items-center gap-4">
					<Loader2 className="text-muted-foreground size-8 animate-spin" />
					<p className="text-muted-foreground text-sm">Opening editor...</p>
				</div>
			</div>
		);
	}

	return <EditorScreen projectId={resolvedProjectId} />;
}
