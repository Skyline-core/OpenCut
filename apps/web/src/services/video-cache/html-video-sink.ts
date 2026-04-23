import type { WrappedCanvas } from "mediabunny";
import { createOffscreenCanvas } from "@/services/renderer/canvas-utils";

/** Max long edge of decoded RGB for preview sinks; tighter for UHD/4K HEVC (Android WebView). */
export function maxVideoSinkEdgePx(videoWidth: number, videoHeight: number): number {
	const maxEdge = Math.max(videoWidth, videoHeight);
	const pixels = videoWidth * videoHeight;
	if (maxEdge >= 3840 || pixels >= 3840 * 2160) {
		return 1280;
	}
	if (maxEdge >= 2160 || pixels >= 2560 * 1440) {
		return 1280;
	}
	return 1920;
}

const SEEK_SKIP_SECONDS = 1 / 45;

function waitSeeked(video: HTMLVideoElement): Promise<void> {
	if (!video.seeking) {
		return Promise.resolve();
	}
	return new Promise((resolve) => {
		video.addEventListener("seeked", () => resolve(), { once: true });
	});
}

/**
 * Video frames via the browser's built-in &lt;video&gt; decoder + 2D drawImage.
 * More reliable than WebCodecs→canvas in many Android WebViews when feeding the GPU compositor.
 */
export class HtmlVideoSink {
	private readonly video: HTMLVideoElement;
	private readonly objectUrl: string;
	private readyPromise: Promise<void>;

	constructor(file: File) {
		if (typeof document === "undefined" || !document.body) {
			throw new Error("HtmlVideoSink requires a browser document");
		}
		this.video = document.createElement("video");
		this.objectUrl = URL.createObjectURL(file);
		this.video.src = this.objectUrl;
		this.video.playsInline = true;
		this.video.muted = true;
		this.video.setAttribute("playsinline", "true");
		this.video.preload = "auto";
		// In-document video decodes more reliably in Android WebView than detached nodes.
		this.video.style.cssText =
			"position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
		document.body.appendChild(this.video);

		this.readyPromise = new Promise((resolve, reject) => {
			const onError = () => {
				reject(new Error("HTMLVideoSink: failed to load video"));
			};
			this.video.addEventListener("error", onError, { once: true });
			this.video.addEventListener(
				"loadeddata",
				() => {
					this.video.removeEventListener("error", onError);
					resolve();
				},
				{ once: true },
			);
		});
	}

	async init(): Promise<void> {
		await this.readyPromise;
	}

	async getFrameAt({ time }: { time: number }): Promise<WrappedCanvas | null> {
		await this.readyPromise;

		const duration = this.video.duration;
		if (!Number.isFinite(duration) || duration <= 0) {
			return null;
		}

		const clamped = Math.min(Math.max(0, time), Math.max(0, duration - 1e-3));
		if (Math.abs(this.video.currentTime - clamped) > SEEK_SKIP_SECONDS) {
			this.video.currentTime = clamped;
			await waitSeeked(this.video);
		} else {
			await new Promise<void>((r) => requestAnimationFrame(() => r()));
		}

		const vw = this.video.videoWidth;
		const vh = this.video.videoHeight;
		if (vw < 1 || vh < 1) {
			return null;
		}

		const capEdge = maxVideoSinkEdgePx(vw, vh);
		const maxEdge = Math.max(vw, vh);
		const scale = maxEdge > capEdge ? capEdge / maxEdge : 1;
		const tw = Math.max(1, Math.round(vw * scale));
		const th = Math.max(1, Math.round(vh * scale));

		const canvas = createOffscreenCanvas({ width: tw, height: th });
		const ctx = canvas.getContext("2d") as
			| CanvasRenderingContext2D
			| OffscreenCanvasRenderingContext2D
			| null;
		if (!ctx) {
			return null;
		}
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = scale < 1 ? "low" : "high";
		ctx.drawImage(this.video, 0, 0, tw, th);

		return {
			canvas,
			timestamp: clamped,
			duration: 1 / 30,
		};
	}

	dispose(): void {
		this.video.pause();
		this.video.removeAttribute("src");
		this.video.load();
		this.video.remove();
		URL.revokeObjectURL(this.objectUrl);
	}
}
