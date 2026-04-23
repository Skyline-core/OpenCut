"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import useDeepCompareEffect from "use-deep-compare-effect";
import { useEditor } from "@/hooks/use-editor";
import { useRafLoop } from "@/hooks/use-raf-loop";
import { useContainerSize } from "@/hooks/use-container-size";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { CanvasRenderer } from "@/services/renderer/canvas-renderer";
import { TICKS_PER_SECOND } from "@/lib/wasm";
import type { RootNode } from "@/services/renderer/nodes/root-node";
import { buildScene } from "@/services/renderer/scene-builder";
import { PreviewInteractionOverlay } from "./preview-interaction-overlay";
import { BookmarkNoteOverlay } from "./bookmark-note-overlay";
import { GuideOverlay } from "./guide-overlay";
import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu";
import { usePreviewStore } from "@/stores/preview-store";
import { PreviewContextMenu } from "./context-menu";
import { PreviewToolbar } from "./toolbar";
import {
	PreviewViewportProvider,
	usePreviewViewportState,
} from "./preview-viewport";
import { renderAndroidWebShell2DPreview } from "@/lib/preview/render-android-web-shell-canvas2d";
import { hasHeavyPreviewVideoFootage } from "@/lib/media/media-utils";
import { isAndroidWebShell } from "@/utils/android-web-shell";

/**
 * Android WebView (shell): max preview timeline updates per second when the
 * project includes UHD/QHD+ video metadata. Does not apply while scrubbing.
 * Tune here if preview feels choppy vs. too heavy on device.
 */
const ANDROID_WEB_SHELL_HEAVY_UHD_PREVIEW_FPS = 30;

function usePreviewSize() {
	const canvasSize = useEditor(
		(e) => e.project.getActive()?.settings.canvasSize,
	);

	return {
		width: canvasSize?.width,
		height: canvasSize?.height,
	};
}

function normalizeWheelDelta({
	delta,
	deltaMode,
	pageSize,
}: {
	delta: number;
	deltaMode: number;
	pageSize: number;
}): number {
	if (deltaMode === WheelEvent.DOM_DELTA_LINE) {
		return delta * 16;
	}

	if (deltaMode === WheelEvent.DOM_DELTA_PAGE) {
		return delta * pageSize;
	}

	return delta;
}

export function PreviewPanel() {
	const containerRef = useRef<HTMLDivElement>(null);
	const { toggleFullscreen } = useFullscreen({ containerRef });

	return (
		<div
			ref={containerRef}
			className="panel bg-background relative flex size-full min-h-0 min-w-0 flex-col rounded-sm border"
		>
			<PreviewCanvas
				containerRef={containerRef}
				onToggleFullscreen={toggleFullscreen}
			/>
			<RenderTreeController />
		</div>
	);
}

function RenderTreeController() {
	const editor = useEditor();
	const tracks = useEditor(
		(e) => e.timeline.getPreviewTracks() ?? e.scenes.getActiveScene().tracks,
	);
	const mediaAssets = useEditor((e) => e.media.getAssets());
	const activeProject = useEditor((e) => e.project.getActive());

	const { width, height } = usePreviewSize();

	useDeepCompareEffect(() => {
		if (!activeProject) return;

		const duration = editor.timeline.getTotalDuration();
		const renderTree = buildScene({
			tracks,
			mediaAssets,
			duration,
			canvasSize: { width, height },
			background: activeProject.settings.background,
			isPreview: true,
		});

		editor.renderer.setRenderTree({ renderTree });
	}, [tracks, mediaAssets, activeProject?.settings.background, width, height]);

	return null;
}

function PreviewCanvas({
	containerRef,
	onToggleFullscreen,
}: {
	containerRef: React.RefObject<HTMLElement | null>;
	onToggleFullscreen: () => void;
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const viewportRef = useRef<HTMLDivElement>(null);
	const lastFrameRef = useRef(-1);
	const lastWebShellRenderTimeRef = useRef<number>(NaN);
	const lastWebShellHeavyBucketRef = useRef<number>(NaN);
	const lastSceneRef = useRef<RootNode | null>(null);
	const renderingRef = useRef(false);
	const { width: nativeWidth, height: nativeHeight } = usePreviewSize();
	const viewportSize = useContainerSize({ containerRef: viewportRef });
	const editor = useEditor();
	const activeProject = useEditor((e) => e.project.getActive());
	const renderTree = useEditor((e) => e.renderer.getRenderTree());
	const { overlays } = usePreviewStore();

	const fallbackW = activeProject.settings.canvasSize.width;
	const fallbackH = activeProject.settings.canvasSize.height;
	const canvasPixelW =
		typeof nativeWidth === "number" && nativeWidth > 0
			? nativeWidth
			: fallbackW;
	const canvasPixelH =
		typeof nativeHeight === "number" && nativeHeight > 0
			? nativeHeight
			: fallbackH;

	const viewport = usePreviewViewportState({
		canvasHeight: canvasPixelH,
		canvasWidth: canvasPixelW,
		viewportHeight: viewportSize.height,
		viewportRef,
		viewportWidth: viewportSize.width,
	});

	const renderer = useMemo(() => {
		return new CanvasRenderer({
			width: canvasPixelW,
			height: canvasPixelH,
			fps: activeProject.settings.fps,
		});
	}, [canvasPixelW, canvasPixelH, activeProject.settings.fps]);

	const render = useCallback(() => {
		const target = canvasRef.current;
		if (
			!target ||
			renderingRef.current ||
			canvasPixelW < 1 ||
			canvasPixelH < 1
		) {
			return;
		}
		if (!isAndroidWebShell() && !renderTree) {
			return;
		}

		const renderTime = Math.min(
			editor.playback.getCurrentTime(),
			editor.timeline.getLastFrameTime(),
		);
		const ticksPerFrame = Math.round(
			(TICKS_PER_SECOND * renderer.fps.denominator) / renderer.fps.numerator,
		);
		const frame = Math.floor(renderTime / ticksPerFrame);

		const mediaAssets = editor.media.getAssets();
		const heavyUhdFootage = hasHeavyPreviewVideoFootage(mediaAssets);
		const isScrubbing = editor.playback.getIsScrubbing();
		const heavyPreviewTickInterval = Math.round(
			TICKS_PER_SECOND / ANDROID_WEB_SHELL_HEAVY_UHD_PREVIEW_FPS,
		);

		const sceneChanged = renderTree !== lastSceneRef.current;
		const isShell = isAndroidWebShell();
		let timeBucketChanged: boolean;
		if (!isShell) {
			timeBucketChanged = frame !== lastFrameRef.current;
		} else if (!Number.isFinite(lastWebShellRenderTimeRef.current)) {
			timeBucketChanged = true;
		} else if (heavyUhdFootage && !isScrubbing) {
			const bucket = Math.floor(renderTime / heavyPreviewTickInterval);
			timeBucketChanged = bucket !== lastWebShellHeavyBucketRef.current;
		} else {
			timeBucketChanged = renderTime !== lastWebShellRenderTimeRef.current;
		}

		if (!sceneChanged && !timeBucketChanged) {
			return;
		}

		renderingRef.current = true;
		lastSceneRef.current = renderTree;
		if (isShell) {
			lastWebShellRenderTimeRef.current = renderTime;
			if (heavyUhdFootage && !isScrubbing) {
				lastWebShellHeavyBucketRef.current = Math.floor(
					renderTime / heavyPreviewTickInterval,
				);
			} else {
				lastWebShellHeavyBucketRef.current = NaN;
			}
		} else {
			lastFrameRef.current = frame;
		}

		if (isShell) {
			const tracks =
				editor.timeline.getPreviewTracks() ??
				editor.scenes.getActiveScene().tracks;
			renderAndroidWebShell2DPreview({
				targetCanvas: target,
				renderTime,
				tracks,
				mediaAssets,
				background: activeProject.settings.background,
			})
				.catch((error: unknown) => {
					console.warn("Android 2D preview render failed", error);
				})
				.finally(() => {
					renderingRef.current = false;
				});
			return;
		}

		if (!renderTree) {
			renderingRef.current = false;
			return;
		}

		renderer
			.renderToCanvas({
				node: renderTree,
				time: renderTime,
				targetCanvas: target,
			})
			.catch((error: unknown) => {
				console.warn("Preview frame render failed", error);
			})
			.finally(() => {
				renderingRef.current = false;
			});
	}, [
		renderer,
		renderTree,
		editor,
		canvasPixelW,
		canvasPixelH,
		activeProject.settings.background,
	]);

	useRafLoop(render);

	useEffect(() => {
		const container = viewportRef.current;
		if (!container) return;

		let pendingZoomDelta = 0;
		let pendingPanDeltaX = 0;
		let pendingPanDeltaY = 0;
		let zoomRafId: ReturnType<typeof requestAnimationFrame> | null = null;
		let panRafId: ReturnType<typeof requestAnimationFrame> | null = null;

		const onWheel = (event: WheelEvent) => {
			const normalizedDeltaX = normalizeWheelDelta({
				delta: event.deltaX,
				deltaMode: event.deltaMode,
				pageSize: container.clientWidth,
			});
			const normalizedDeltaY = normalizeWheelDelta({
				delta: event.deltaY,
				deltaMode: event.deltaMode,
				pageSize: container.clientHeight,
			});
			const isZoomGesture = event.ctrlKey || event.metaKey;
			if (isZoomGesture) {
				event.preventDefault();
				pendingZoomDelta += normalizedDeltaY;

				if (zoomRafId === null) {
					zoomRafId = requestAnimationFrame(() => {
						const cappedDelta =
							Math.sign(pendingZoomDelta) *
							Math.min(Math.abs(pendingZoomDelta), 30);
						const zoomFactor = Math.exp(-cappedDelta / 300);

						viewport.scaleZoom({ factor: zoomFactor });
						pendingZoomDelta = 0;
						zoomRafId = null;
					});
				}

				return;
			}

			if (!viewport.canPan) {
				return;
			}

			if (normalizedDeltaX === 0 && normalizedDeltaY === 0) {
				return;
			}

			event.preventDefault();
			pendingPanDeltaX += normalizedDeltaX;
			pendingPanDeltaY += normalizedDeltaY;

			if (panRafId === null) {
				panRafId = requestAnimationFrame(() => {
					viewport.panByScreenDelta({
						deltaX: pendingPanDeltaX,
						deltaY: pendingPanDeltaY,
					});
					pendingPanDeltaX = 0;
					pendingPanDeltaY = 0;
					panRafId = null;
				});
			}
		};

		container.addEventListener("wheel", onWheel, {
			capture: true,
			passive: false,
		});

		return () => {
			container.removeEventListener("wheel", onWheel, {
				capture: true,
			});
			if (zoomRafId !== null) {
				cancelAnimationFrame(zoomRafId);
			}
			if (panRafId !== null) {
				cancelAnimationFrame(panRafId);
			}
		};
	}, [viewport.canPan, viewport.panByScreenDelta, viewport.scaleZoom]);

	return (
		<PreviewViewportProvider value={viewport}>
			<div className="flex size-full min-h-0 min-w-0 flex-col">
				<div className="flex min-h-0 min-w-0 flex-1 p-2 pb-0">
					<ContextMenu>
						<ContextMenuTrigger asChild>
							<div
								ref={viewportRef}
								className="relative flex size-full min-h-0 min-w-0 items-center justify-center overflow-hidden"
							>
								<canvas
									ref={canvasRef}
									width={canvasPixelW}
									height={canvasPixelH}
									className="absolute block border"
									style={{
										left: viewport.sceneLeft,
										top: viewport.sceneTop,
										width: viewport.sceneWidth,
										height: viewport.sceneHeight,
										background:
											activeProject.settings.background.type === "blur"
												? "transparent"
												: activeProject?.settings.background.color,
									}}
								/>
								<GuideOverlay />
								<PreviewInteractionOverlay />
								{overlays.bookmarks && <BookmarkNoteOverlay />}
							</div>
						</ContextMenuTrigger>
						<PreviewContextMenu
							onToggleFullscreen={onToggleFullscreen}
							containerRef={containerRef}
						/>
					</ContextMenu>
				</div>
				<PreviewToolbar onToggleFullscreen={onToggleFullscreen} />
			</div>
		</PreviewViewportProvider>
	);
}
