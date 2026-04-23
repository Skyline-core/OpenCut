import {
	getElementLocalTime,
	resolveOpacityAtTime,
	resolveTransformAtTime,
} from "@/lib/animation";
import type { MediaAsset } from "@/lib/media/types";
import type { TBackground } from "@/lib/project/types";
import { getSourceTimeAtClipTime } from "@/lib/retime";
import type { SceneTracks, TimelineTrack } from "@/lib/timeline";
import { createOffscreenCanvas } from "@/services/renderer/canvas-utils";
import { loadImageSource } from "@/services/renderer/nodes/image-node";
import { videoCache } from "@/services/video-cache/service";
import { mediaTimeToSeconds } from "opencut-wasm";

type Canvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

let scratchBuffer: OffscreenCanvas | HTMLCanvasElement | null = null;
let scratchBufferW = 0;
let scratchBufferH = 0;

function getScratchBuffer(width: number, height: number) {
	if (!scratchBuffer || scratchBufferW !== width || scratchBufferH !== height) {
		scratchBuffer = createOffscreenCanvas({ width, height });
		scratchBufferW = width;
		scratchBufferH = height;
	}
	return scratchBuffer;
}

type Quad = {
	centerX: number;
	centerY: number;
	width: number;
	height: number;
	rotationDegrees: number;
	flipX: boolean;
	flipY: boolean;
};

function getVisibleSortedElements({ track }: { track: TimelineTrack }) {
	return track.elements
		.filter((element) => !("hidden" in element && element.hidden))
		.slice()
		.sort((a, b) => {
			if (a.startTime !== b.startTime) return a.startTime - b.startTime;
			return a.id.localeCompare(b.id);
		});
}

function getOrderedVisualTracks(tracks: SceneTracks): TimelineTrack[] {
	const visibleTracks = [
		...tracks.overlay.filter((track) => !("hidden" in track && track.hidden)),
		...(!tracks.main.hidden ? [tracks.main] : []),
	];
	return visibleTracks.slice().reverse();
}

function computeContainQuad({
	canvasWidth,
	canvasHeight,
	sourceWidth,
	sourceHeight,
	transform,
}: {
	canvasWidth: number;
	canvasHeight: number;
	sourceWidth: number;
	sourceHeight: number;
	transform: ReturnType<typeof resolveTransformAtTime>;
}): Quad {
	const containScale = Math.min(
		canvasWidth / sourceWidth,
		canvasHeight / sourceHeight,
	);
	const scaledWidth = sourceWidth * containScale * transform.scaleX;
	const scaledHeight = sourceHeight * containScale * transform.scaleY;
	const absWidth = Math.abs(scaledWidth);
	const absHeight = Math.abs(scaledHeight);

	return {
		centerX: canvasWidth / 2 + transform.position.x,
		centerY: canvasHeight / 2 + transform.position.y,
		width: absWidth,
		height: absHeight,
		rotationDegrees: transform.rotate,
		flipX: scaledWidth < 0,
		flipY: scaledHeight < 0,
	};
}

function drawImageInQuad({
	ctx,
	image,
	quad,
	opacity,
}: {
	ctx: Canvas2D;
	image: CanvasImageSource;
	quad: Quad;
	opacity: number;
}) {
	ctx.save();
	ctx.globalAlpha = opacity;
	ctx.translate(quad.centerX, quad.centerY);
	ctx.rotate((quad.rotationDegrees * Math.PI) / 180);
	if (quad.flipX) ctx.scale(-1, 1);
	if (quad.flipY) ctx.scale(1, -1);
	ctx.drawImage(
		image,
		-quad.width / 2,
		-quad.height / 2,
		quad.width,
		quad.height,
	);
	ctx.restore();
}

function fillBackground({
	ctx,
	width,
	height,
	background,
}: {
	ctx: Canvas2D;
	width: number;
	height: number;
	background: TBackground;
}) {
	if (background.type === "blur") {
		ctx.fillStyle = "#0a0a0a";
		ctx.fillRect(0, 0, width, height);
		return;
	}
	if (background.type === "color") {
		ctx.fillStyle =
			background.color === "transparent" ? "#000000" : background.color;
		ctx.fillRect(0, 0, width, height);
		return;
	}
	ctx.fillStyle = "#000000";
	ctx.fillRect(0, 0, width, height);
}

/**
 * WebView-safe preview: solid 2D compositing without WASM/WebGPU.
 * Used when the GPU compositor reliably paints black on Android WebView.
 */
export async function renderAndroidWebShell2DPreview({
	targetCanvas,
	renderTime,
	tracks,
	mediaAssets,
	background,
}: {
	targetCanvas: HTMLCanvasElement;
	renderTime: number;
	tracks: SceneTracks;
	mediaAssets: MediaAsset[];
	background: TBackground;
}): Promise<void> {
	const width = targetCanvas.width;
	const height = targetCanvas.height;
	if (width < 1 || height < 1) {
		return;
	}

	const composeCanvas = getScratchBuffer(width, height);
	const ctx = composeCanvas.getContext("2d") as Canvas2D | null;
	if (!ctx) {
		return;
	}

	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = "source-over";
	fillBackground({ ctx, width, height, background });

	const mediaMap = new Map(mediaAssets.map((m) => [m.id, m]));
	const orderedTracks = getOrderedVisualTracks(tracks);

	for (const track of orderedTracks) {
		if (track.type === "audio" || track.type === "effect") {
			continue;
		}

		const elements = getVisibleSortedElements({ track });

		for (const element of elements) {
			const clipTime = renderTime - element.startTime;
			if (clipTime < 0 || clipTime >= element.duration) {
				continue;
			}

			const localTime = getElementLocalTime({
				timelineTime: renderTime,
				elementStartTime: element.startTime,
				elementDuration: element.duration,
			});

			if (element.type === "video") {
				const asset = mediaMap.get(element.mediaId);
				if (!asset || asset.type !== "video" || !asset.file) {
					continue;
				}

				const sourceTimeTicks =
					element.trimStart +
					getSourceTimeAtClipTime({
						clipTime,
						retime: element.retime,
					});
				const seconds = mediaTimeToSeconds({ time: sourceTimeTicks });

				const frame = await videoCache.getFrameAt({
					mediaId: asset.id,
					file: asset.file,
					time: seconds,
				});
				if (!frame) {
					continue;
				}

				const sw = frame.canvas.width;
				const sh = frame.canvas.height;
				const transform = resolveTransformAtTime({
					baseTransform: element.transform,
					animations: element.animations,
					localTime,
				});
				const opacity = resolveOpacityAtTime({
					baseOpacity: element.opacity,
					animations: element.animations,
					localTime,
				});

				const quad = computeContainQuad({
					canvasWidth: width,
					canvasHeight: height,
					sourceWidth: sw,
					sourceHeight: sh,
					transform,
				});
				drawImageInQuad({
					ctx,
					image: frame.canvas,
					quad,
					opacity,
				});
				continue;
			}

			if (element.type === "image") {
				const asset = mediaMap.get(element.mediaId);
				if (!asset || asset.type !== "image" || !asset.url) {
					continue;
				}

				const img = await loadImageSource(asset.url, 2048);
				const transform = resolveTransformAtTime({
					baseTransform: element.transform,
					animations: element.animations,
					localTime,
				});
				const opacity = resolveOpacityAtTime({
					baseOpacity: element.opacity,
					animations: element.animations,
					localTime,
				});

				const quad = computeContainQuad({
					canvasWidth: width,
					canvasHeight: height,
					sourceWidth: img.width,
					sourceHeight: img.height,
					transform,
				});
				drawImageInQuad({
					ctx,
					image: img.source,
					quad,
					opacity,
				});
			}
		}
	}

	const targetCtx = targetCanvas.getContext(
		"2d",
	) as CanvasRenderingContext2D | null;
	if (!targetCtx) {
		return;
	}
	targetCtx.setTransform(1, 0, 0, 1, 0, 0);
	targetCtx.globalAlpha = 1;
	targetCtx.globalCompositeOperation = "source-over";
	targetCtx.drawImage(composeCanvas as CanvasImageSource, 0, 0, width, height);
}
