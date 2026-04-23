"use client";

import { useRouter } from "next/navigation";
import {
	ResizablePanelGroup,
	ResizablePanel,
	ResizableHandle,
} from "@/components/ui/resizable";
import { AssetsPanel } from "@/components/editor/panels/assets";
import { PropertiesPanel } from "@/components/editor/panels/properties";
import { Timeline } from "@/components/editor/panels/timeline";
import { PreviewPanel } from "@/components/editor/panels/preview";
import { EditorHeader } from "@/components/editor/editor-header";
import { EditorProvider } from "@/components/providers/editor-provider";
import { Onboarding } from "@/components/editor/onboarding";
import { MigrationDialog } from "@/components/editor/dialogs/migration-dialog";
import { usePanelStore } from "@/stores/panel-store";
import { usePasteMedia } from "@/hooks/use-paste-media";
import { MobileGate } from "@/components/editor/mobile-gate";
import { useState, type ComponentType } from "react";
import { useEditor } from "@/hooks/use-editor";
import { Cancel01Icon, Logout05Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { ChangelogNotification } from "@/lib/changelog/components/changelog-notification";
import { useIsAndroidApp } from "@/hooks/use-android-app";
import { cn } from "@/utils/ui";
import { ImageIcon, SlidersHorizontal, Clapperboard } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { ExportButton } from "@/components/editor/export-button";
import "@/components/mobile/opencut-mobile.css";

export function EditorScreen({ projectId }: { projectId: string }) {
	const isAndroidApp = useIsAndroidApp();

	return (
		<MobileGate>
			<EditorProvider projectId={projectId}>
				<div
					className={cn(
						"bg-background flex h-screen w-screen flex-col overflow-hidden",
						isAndroidApp && "android-app opencut-mobile-root",
					)}
				>
					<DegradedRendererBanner />
					{isAndroidApp ? <AndroidEditorHeader /> : <EditorHeader />}
					<div className="min-h-0 min-w-0 flex-1">
						{isAndroidApp ? <AndroidEditorLayout /> : <EditorLayout />}
					</div>
					<Onboarding />
					<MigrationDialog />
					<ChangelogNotification />
				</div>
			</EditorProvider>
		</MobileGate>
	);
}

function DegradedRendererBanner() {
	const isDegraded = useEditor((e) => e.renderer.isDegraded);
	const [dismissed, setDismissed] = useState(false);
	if (!isDegraded || dismissed) return null;

	return (
		<div className="bg-accent border-b h-9 flex items-center justify-center gap-2 text-xs text-muted-foreground">
			<span>For the best experience, open OpenCut in Chrome.</span>
			<Button
				variant="text"
				size="icon"
				className="p-0 w-auto [&_svg]:size-3.5"
				onClick={() => setDismissed(true)}
				aria-label="Dismiss"
			>
				<HugeiconsIcon icon={Cancel01Icon} />
			</Button>
		</div>
	);
}

function EditorLayout() {
	usePasteMedia();
	const { panels, setPanel } = usePanelStore();

	return (
		<ResizablePanelGroup
			direction="vertical"
			className="size-full gap-[0.18rem]"
			onLayout={(sizes) => {
				setPanel("mainContent", sizes[0] ?? panels.mainContent);
				setPanel("timeline", sizes[1] ?? panels.timeline);
			}}
		>
			<ResizablePanel
				defaultSize={panels.mainContent}
				minSize={30}
				maxSize={85}
				className="min-h-0"
			>
				<ResizablePanelGroup
					direction="horizontal"
					className="size-full gap-[0.19rem] px-3"
					onLayout={(sizes) => {
						setPanel("tools", sizes[0] ?? panels.tools);
						setPanel("preview", sizes[1] ?? panels.preview);
						setPanel("properties", sizes[2] ?? panels.properties);
					}}
				>
					<ResizablePanel
						defaultSize={panels.tools}
						minSize={15}
						maxSize={40}
						className="min-w-0"
					>
						<AssetsPanel />
					</ResizablePanel>

					<ResizableHandle withHandle />

					<ResizablePanel
						defaultSize={panels.preview}
						minSize={30}
						className="min-h-0 min-w-0 flex-1"
					>
						<PreviewPanel />
					</ResizablePanel>

					<ResizableHandle withHandle />

					<ResizablePanel
						defaultSize={panels.properties}
						minSize={15}
						maxSize={40}
						className="min-w-0"
					>
						<PropertiesPanel />
					</ResizablePanel>
				</ResizablePanelGroup>
			</ResizablePanel>

			<ResizableHandle withHandle />

			<ResizablePanel
				defaultSize={panels.timeline}
				minSize={15}
				maxSize={70}
				className="min-h-0 px-3 pb-3"
			>
				<Timeline />
			</ResizablePanel>
		</ResizablePanelGroup>
	);
}

function AndroidEditorHeader() {
	const router = useRouter();
	const editor = useEditor();
	const activeProject = useEditor((e) => e.project.getActive());
	const [isExiting, setIsExiting] = useState(false);

	const handleExit = async () => {
		if (isExiting) return;
		setIsExiting(true);
		try {
			await editor.project.prepareExit();
			editor.project.closeProject();
		} catch (error) {
			console.error("Failed to prepare project exit:", error);
		} finally {
			editor.project.closeProject();
			router.push("/projects");
		}
	};

	return (
		<header
			className="border-b"
			style={{ borderColor: "var(--border, hsl(var(--border)))" }}
		>
			<div className="nav-bar" style={{ borderBottom: "none" }}>
				<button
					type="button"
					className="icon-btn"
					onClick={handleExit}
					disabled={isExiting}
					aria-label="Volver a proyectos"
				>
					←
				</button>
				<div
					className="logo-text"
					style={{
						fontSize: 14,
						textAlign: "center",
						flex: 1,
						minWidth: 0,
					}}
				>
					{activeProject?.metadata.name || "OpenCut"}
				</div>
				<div
					className="nav-actions"
					style={{ display: "flex", alignItems: "center", gap: 6 }}
				>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<button type="button" className="icon-btn" aria-label="Más">
								⋯
							</button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-48">
							<div className="flex items-center justify-between gap-2 px-2 py-1.5">
								<span className="text-muted-foreground text-sm">Tema</span>
								<ThemeToggle className="size-8 rounded-lg" />
							</div>
							<DropdownMenuItem
								onClick={handleExit}
								disabled={isExiting}
								icon={<HugeiconsIcon icon={Logout05Icon} />}
							>
								Salir del proyecto
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<ExportButton useMobileChrome />
				</div>
			</div>
		</header>
	);
}

type AndroidEditorTab = "main" | "assets" | "properties";

function AndroidEditorLayout() {
	usePasteMedia();
	const [tab, setTab] = useState<AndroidEditorTab>("main");
	return (
		<div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
			<div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 pt-2">
				{tab === "main" && (
					<div className="oc-android-editor-split">
						<div className="oc-android-preview-wrap">
							<PreviewPanel />
						</div>
						<div className="oc-android-timeline-wrap">
							<Timeline />
						</div>
					</div>
				)}
				{tab === "assets" && (
					<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
						<AssetsPanel />
					</div>
				)}
				{tab === "properties" && (
					<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
						<PropertiesPanel />
					</div>
				)}
			</div>
			<nav className="oc-editor-tabbar" aria-label="Editor">
				<div className="oc-editor-tabbar-inner oc-editor-tabbar-inner--three">
					<AndroidTabButton
						label="Editar"
						icon={Clapperboard}
						active={tab === "main"}
						onClick={() => setTab("main")}
					/>
					<AndroidTabButton
						label="Medios"
						icon={ImageIcon}
						active={tab === "assets"}
						onClick={() => setTab("assets")}
					/>
					<AndroidTabButton
						label="Ajustes"
						icon={SlidersHorizontal}
						active={tab === "properties"}
						onClick={() => setTab("properties")}
					/>
				</div>
			</nav>
		</div>
	);
}

function AndroidTabButton({
	label,
	icon: Icon,
	active,
	onClick,
}: {
	label: string;
	icon: ComponentType<{ className?: string }>;
	active: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			className="oc-tab-btn"
			data-active={active ? "true" : "false"}
			onClick={onClick}
		>
			<Icon className="oc-tab-icon" />
			<span className="oc-tab-label">{label}</span>
		</button>
	);
}
