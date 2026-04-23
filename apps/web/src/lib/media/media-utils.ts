import type { MediaAsset, MediaType } from "@/lib/media/types";

export const SUPPORTS_AUDIO: readonly MediaType[] = ["audio", "video"];

export function mediaSupportsAudio({
	media,
}: {
	media: MediaAsset | null | undefined;
}): boolean {
	if (!media) return false;
	return SUPPORTS_AUDIO.includes(media.type);
}

export const getMediaTypeFromFile = ({
	file,
}: {
	file: File;
}): MediaType | null => {
	const { type } = file;

	if (type.startsWith("image/")) {
		return "image";
	}
	if (type.startsWith("video/")) {
		return "video";
	}
	if (type.startsWith("audio/")) {
		return "audio";
	}

	return null;
};

/**
 * Used to reduce preview refresh rate on constrained shells when library metadata
 * indicates QHD+/UHD footage (4K HEVC decode cost).
 */
export function hasHeavyPreviewVideoFootage(
	assets: readonly MediaAsset[],
): boolean {
	for (const asset of assets) {
		if (asset.type !== "video") {
			continue;
		}
		const w = asset.width ?? 0;
		const h = asset.height ?? 0;
		if (w < 1 || h < 1) {
			continue;
		}
		if (Math.max(w, h) >= 2160) {
			return true;
		}
		if (w * h >= 2560 * 1440) {
			return true;
		}
	}
	return false;
}
