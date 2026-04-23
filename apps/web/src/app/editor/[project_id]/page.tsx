"use client";

import { useParams } from "next/navigation";
import { EditorScreen } from "@/components/editor/editor-screen";

export default function Editor() {
	const params = useParams();
	const projectId = params.project_id as string;
	return <EditorScreen projectId={projectId} />;
}
