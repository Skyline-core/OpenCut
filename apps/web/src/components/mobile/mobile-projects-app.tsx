"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { formatTimecode, mediaTimeToSeconds } from "opencut-wasm";
import { toast } from "sonner";
import { useEditor } from "@/hooks/use-editor";
import { useProjectsStore } from "@/app/projects/store";
import type { TProjectMetadata, TProjectSortOption } from "@/lib/project/types";
import { ChangelogNotification } from "@/lib/changelog/components/changelog-notification";
import { MigrationDialog } from "@/components/editor/dialogs/migration-dialog";
import { StoragePersistenceDialog } from "@/components/editor/dialogs/storage-persistence-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { OcVideoIcon } from "@/components/icons";
import { formatDate } from "@/utils/date";
import { cn } from "@/utils/ui";
import "./opencut-mobile.css";

type MobileShellView = "home" | "library" | "export" | "settings";

const THUMB_GRADIENTS: readonly string[] = [
	"linear-gradient(135deg, #1a0a2e, #2e1a0a)",
	"linear-gradient(135deg, #0a1a2e, #0a2e1a)",
	"linear-gradient(135deg, #2e0a0a, #2e2a0a)",
	"linear-gradient(135deg, #0a2e2e, #1a0a2e)",
	"linear-gradient(135deg, #2a1a3a, #0f2e2e)",
] as const;

const THUMB_EMOJI = ["🌅", "🎬", "💻", "🔥", "🎙️", "🌆", "✨", "🎨"] as const;

function hashString(s: string): number {
	let h = 0;
	for (let i = 0; i < s.length; i += 1) {
		h = (h * 31 + s.charCodeAt(i)) | 0;
	}
	return Math.abs(h);
}

function mediaSrcUnoptimized(src: string): boolean {
	return src.startsWith("data:") || src.startsWith("blob:");
}

const formatProjectDuration = ({
	duration,
}: {
	duration: number | undefined;
}): string | null => {
	if (duration === undefined) return null;
	const durationSeconds = mediaTimeToSeconds({ time: duration });
	const format = durationSeconds >= 3600 ? "HH:MM:SS" : "MM:SS";
	return formatTimecode({ time: duration, format }) ?? "";
};

function MobileStatusBar() {
	const [now, setNow] = useState(() => new Date());
	useEffect(() => {
		const t = setInterval(() => setNow(new Date()), 30_000);
		return () => clearInterval(t);
	}, []);
	const t = now.toLocaleTimeString(undefined, {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	});

	return (
		<div className="status-bar" aria-hidden="true">
			<span>{t}</span>
			<span style={{ color: "var(--accent)", fontWeight: 600 }}>OpenCut</span>
			<span>100%</span>
		</div>
	);
}

function MobileHomeScreen({
	projects,
	isLoading,
	onCreate,
	onOpenProject,
	onGoLibrary,
	onGoSettings,
	searchOpen,
	setSearchOpen,
}: {
	projects: TProjectMetadata[];
	isLoading: boolean;
	onCreate: () => void;
	onOpenProject: (id: string) => void;
	onGoLibrary: () => void;
	onGoSettings: () => void;
	searchOpen: boolean;
	setSearchOpen: (v: boolean) => void;
}) {
	const { searchQuery, setSearchQuery } = useProjectsStore();
	const onSearchToggle = useCallback(() => {
		if (searchOpen) setSearchQuery({ query: "" });
		setSearchOpen(!searchOpen);
	}, [searchOpen, setSearchOpen, setSearchQuery]);

	return (
		<div className="screen">
			<div className="nav-bar">
				<div className="nav-logo">
					<div className="logo-mark">OC</div>
					<div className="logo-text">
						Open<span>Cut</span>
					</div>
				</div>
				<div className="nav-actions">
					<button
						type="button"
						className="icon-btn"
						aria-label={searchOpen ? "Cerrar búsqueda" : "Buscar"}
						onClick={onSearchToggle}
					>
						{searchOpen ? "✕" : "🔍"}
					</button>
					<button
						type="button"
						className="icon-btn"
						aria-label="Ajustes"
						onClick={onGoSettings}
					>
						⚙️
					</button>
				</div>
			</div>

			{searchOpen && (
				<div
					className="section-header"
					style={{
						paddingTop: 0,
						marginTop: 4,
						marginLeft: 16,
						marginRight: 16,
					}}
				>
					<input
						type="search"
						value={searchQuery}
						onChange={(e) => setSearchQuery({ query: e.target.value })}
						placeholder="Buscar proyectos…"
						className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
					/>
				</div>
			)}

			<div className="scroll-content">
				<button
					type="button"
					className="hero-new block w-auto text-left"
					onClick={onCreate}
				>
					<div className="hero-label">✦ Nuevo proyecto</div>
					<div className="hero-title">
						Edita sin
						<br />
						<span>límites</span>
					</div>
					<span className="btn-primary" style={{ display: "inline-flex" }}>
						＋ Crear ahora
					</span>
				</button>

				<div className="section-header">
					<div className="section-title">Recientes</div>
					{projects.length > 0 && (
						<button
							type="button"
							className="see-all"
							onClick={onGoLibrary}
							style={{ background: "none", border: "none", font: "inherit" }}
						>
							ver biblioteca
						</button>
					)}
				</div>

				{isLoading ? (
					<p
						className="px-4 py-6 text-sm text-[var(--text2)]"
						style={{ fontFamily: "var(--mono)" }}
					>
						Cargando…
					</p>
				) : projects.length === 0 ? (
					<div
						className="px-4 py-4 text-center text-sm text-[var(--text2)]"
						style={{ fontFamily: "var(--font)" }}
					>
						<p style={{ marginBottom: 12 }}>
							Aún no hay proyectos. Crea uno y empieza a editar.
						</p>
					</div>
				) : (
					<div className="projects-grid">
						{projects.map((p) => {
							const g =
								THUMB_GRADIENTS[hashString(p.id) % THUMB_GRADIENTS.length];
							const emoji = THUMB_EMOJI[hashString(p.id) % THUMB_EMOJI.length];
							const dur = formatProjectDuration({ duration: p.duration });
							return (
								<button
									type="button"
									key={p.id}
									className="project-card"
									onClick={() => onOpenProject(p.id)}
									style={{
										font: "inherit",
										color: "inherit",
										padding: 0,
										width: "100%",
									}}
								>
									<div className="project-thumb">
										<div
											className="thumb-gradient"
											style={{ background: g, padding: 0 }}
										>
											{p.thumbnail ? (
												<Image
													src={p.thumbnail}
													alt=""
													width={200}
													height={120}
													unoptimized={mediaSrcUnoptimized(p.thumbnail)}
													className="h-full w-full object-cover"
												/>
											) : (
												<span aria-hidden="true" style={{ fontSize: 28 }}>
													{emoji}
												</span>
											)}
										</div>
										{dur && <div className="project-badge">{dur}</div>}
									</div>
									<div className="project-info">
										<div className="project-name">{p.name}</div>
										<div
											className="project-meta"
											style={{ fontFamily: "var(--mono)" }}
										>
											{formatDate({ date: p.updatedAt })}
										</div>
									</div>
								</button>
							);
						})}
					</div>
				)}
				<div style={{ height: 8 }} />
			</div>
		</div>
	);
}

function MobileLibraryScreen({
	projects,
	onOpenProject,
}: {
	projects: TProjectMetadata[];
	onOpenProject: (id: string) => void;
}) {
	return (
		<div className="screen">
			<div className="nav-bar">
				<div className="logo-text" style={{ fontSize: 17 }}>
					Biblioteca
				</div>
			</div>
			<p
				className="px-4 py-2 text-center text-xs text-[var(--text2)]"
				style={{ fontFamily: "var(--mono)" }}
			>
				Abre un proyecto para gestionar medios, clips y capas.
			</p>
			<div className="scroll-content">
				<div className="media-grid">
					{projects.length === 0 ? (
						<div
							className="px-2 py-8 text-center text-sm text-[var(--text2)]"
							style={{ gridColumn: "1 / -1" }}
						>
							Sin proyectos todavía
						</div>
					) : (
						projects.map((p) => {
							const g =
								THUMB_GRADIENTS[hashString(p.id) % THUMB_GRADIENTS.length];
							return (
								<button
									type="button"
									key={p.id}
									className="media-item"
									onClick={() => onOpenProject(p.id)}
									style={{
										font: "inherit",
										color: "inherit",
										padding: 0,
										border: "none",
									}}
								>
									<div
										className="media-thumb"
										style={{
											background: p.thumbnail ? "transparent" : g,
										}}
									>
										{p.thumbnail ? (
											<Image
												src={p.thumbnail}
												alt=""
												width={200}
												height={200}
												unoptimized={mediaSrcUnoptimized(p.thumbnail)}
												className="h-full w-full object-cover"
											/>
										) : (
											<OcVideoIcon className="size-9 text-[var(--text3)]" />
										)}
									</div>
									<div
										className="media-dur"
										style={{
											left: 6,
											right: "auto",
											fontSize: 8,
										}}
									>
										{p.name}
									</div>
								</button>
							);
						})
					)}
				</div>
			</div>
		</div>
	);
}

function MobileExportScreen({
	onOpenEditor,
	hasProject,
}: {
	onOpenEditor: () => void;
	hasProject: boolean;
}) {
	return (
		<div className="screen">
			<div className="nav-bar">
				<div className="logo-text" style={{ fontSize: 17 }}>
					Exportar
				</div>
			</div>
			<div
				className="scroll-content"
				style={{ padding: 16, paddingBottom: 90 }}
			>
				<div className="export-wrap">
					<div
						className="export-section"
						style={{
							border: "1px solid var(--border)",
							borderRadius: 16,
							padding: 16,
							background: "var(--surface2)",
						}}
					>
						<p
							className="text-sm leading-relaxed"
							style={{ color: "var(--text2)" }}
						>
							Renderiza y descarga el vídeo desde el editor. Elige calidad,
							formato y carpeta de destino allí.
						</p>
						<button
							type="button"
							className="btn-primary"
							style={{ width: "100%", marginTop: 16, justifyContent: "center" }}
							disabled={!hasProject}
							onClick={onOpenEditor}
						>
							Ir al editor
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

function MobileSettingsScreen() {
	return (
		<div className="screen">
			<div className="nav-bar">
				<div className="logo-text" style={{ fontSize: 17 }}>
					Ajustes
				</div>
			</div>
			<div className="scroll-content">
				<div className="settings-wrap" style={{ paddingTop: 8 }}>
					<div className="settings-avatar">
						<div className="avatar-ring">🎬</div>
						<div className="avatar-info">
							<div className="name">OpenCut</div>
							<div className="email" style={{ fontFamily: "var(--mono)" }}>
								Editor de vídeo local
							</div>
						</div>
					</div>

					<div
						className="settings-group"
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							padding: 16,
							gap: 12,
						}}
					>
						<span className="settings-name">Tema</span>
						<ThemeToggle className="rounded-lg border border-[var(--border)]" />
					</div>

					<div
						className="settings-name"
						style={{
							fontSize: 10,
							color: "var(--text3)",
							textTransform: "uppercase",
							letterSpacing: 1.5,
							padding: "4px",
						}}
					>
						Enlaces
					</div>
					<div className="settings-group" style={{ padding: 0 }}>
						<Link
							href="/privacy"
							className="settings-item"
							style={{
								textDecoration: "none",
								color: "inherit",
								display: "flex",
							}}
						>
							<div className="settings-left">
								<div
									className="settings-icon"
									style={{ background: "#1a1a2a" }}
								>
									🔐
								</div>
								<div className="settings-name">Privacidad</div>
							</div>
							<div className="settings-arrow">›</div>
						</Link>
						<Link
							href="/terms"
							className="settings-item"
							style={{
								textDecoration: "none",
								color: "inherit",
								display: "flex",
							}}
						>
							<div className="settings-left">
								<div
									className="settings-icon"
									style={{ background: "#1a2a1a" }}
								>
									📄
								</div>
								<div className="settings-name">Términos</div>
							</div>
							<div className="settings-arrow">›</div>
						</Link>
						<Link
							href="https://github.com/OpenCut-Project/OpenCut"
							target="_blank"
							rel="noreferrer"
							className="settings-item"
							style={{
								textDecoration: "none",
								color: "inherit",
								display: "flex",
							}}
						>
							<div className="settings-left">
								<div
									className="settings-icon"
									style={{ background: "#2a2a0a" }}
								>
									⭐
								</div>
								<div className="settings-name">GitHub</div>
							</div>
							<div className="settings-arrow">↗</div>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}

export function MobileProjectsApp() {
	const router = useRouter();
	const editor = useEditor();
	const [view, setView] = useState<MobileShellView>("home");
	const [searchOpen, setSearchOpen] = useState(false);
	const { searchQuery, sortKey, sortOrder } = useProjectsStore();
	const sortOption: TProjectSortOption = `${sortKey}-${sortOrder}`;

	const isLoading = useEditor((e) => e.project.getIsLoading());
	const isInitialized = useEditor((e) => e.project.getIsInitialized());
	const projects = useEditor((e) =>
		e.project.getFilteredAndSortedProjects({ searchQuery, sortOption }),
	);

	const openProject = useCallback(
		(projectId: string) => {
			router.push(`/editor?id=${projectId}`);
		},
		[router],
	);

	const createProject = useCallback(async () => {
		try {
			const projectId = await editor.project.createNewProject({
				name: "Nuevo proyecto",
			});
			router.push(`/editor?id=${projectId}`);
		} catch (error) {
			toast.error("No se pudo crear el proyecto", {
				description:
					error instanceof Error ? error.message : "Inténtalo de nuevo",
			});
		}
	}, [editor.project, router]);

	const openOrCreateEditor = useCallback(async () => {
		const first = projects[0];
		if (first) {
			router.push(`/editor?id=${first.id}`);
		} else {
			await createProject();
		}
	}, [createProject, projects, router]);

	const homeProjects = useEditor((e) => e.project.getSavedProjects());

	return (
		<div className="opencut-mobile-root">
			<MigrationDialog />
			<StoragePersistenceDialog />
			<ChangelogNotification />
			<div className="notch" />
			<MobileStatusBar />

			{view === "home" && (
				<MobileHomeScreen
					projects={projects}
					isLoading={isLoading || !isInitialized}
					onCreate={createProject}
					onOpenProject={openProject}
					onGoLibrary={() => setView("library")}
					onGoSettings={() => setView("settings")}
					searchOpen={searchOpen}
					setSearchOpen={setSearchOpen}
				/>
			)}

			{view === "library" && (
				<MobileLibraryScreen
					projects={homeProjects}
					onOpenProject={openProject}
				/>
			)}

			{view === "export" && (
				<MobileExportScreen
					onOpenEditor={openOrCreateEditor}
					hasProject={homeProjects.length > 0}
				/>
			)}

			{view === "settings" && <MobileSettingsScreen />}

			<nav className="bottom-nav" aria-label="Navegación principal">
				{(
					[
						{ id: "home" as const, icon: "⊞", label: "Inicio" },
						{ id: "library" as const, icon: "◫", label: "Medios" },
						{ id: "add" as const, icon: null, label: "Nuevo" },
						{ id: "export" as const, icon: "↑", label: "Export" },
						{ id: "settings" as const, icon: "⊙", label: "Ajustes" },
					] as const
				).map((n) =>
					n.id === "add" ? (
						<button
							type="button"
							key="add"
							className="nav-add"
							onClick={() => {
								void createProject();
							}}
						>
							<span style={{ fontSize: 24, lineHeight: 1 }}>＋</span>
							<span className="nav-label">Nuevo</span>
						</button>
					) : (
						<button
							type="button"
							key={n.id}
							className={cn("nav-item", view === n.id && "active")}
							onClick={() => setView(n.id)}
						>
							<span className="nav-icon">{n.icon}</span>
							<span className="nav-label">{n.label}</span>
						</button>
					),
				)}
			</nav>
		</div>
	);
}
