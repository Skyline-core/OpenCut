import { z } from "zod";

const webEnvSchema = z.object({
	// Node
	NODE_ENV: z.enum(["development", "production", "test"]),
	ANALYZE: z.string().optional(),
	NEXT_RUNTIME: z.enum(["nodejs", "edge"]).optional(),

	// Public
	NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
	NEXT_PUBLIC_MARBLE_API_URL: z.url(),

	// Server
	DATABASE_URL: z.string().refine(
		(url) =>
			url.startsWith("postgres://") || url.startsWith("postgresql://"),
		"DATABASE_URL must be a postgres:// or postgresql:// URL",
	),

	BETTER_AUTH_SECRET: z.string(),
	UPSTASH_REDIS_REST_URL: z.url(),
	UPSTASH_REDIS_REST_TOKEN: z.string(),
	MARBLE_WORKSPACE_KEY: z.string(),
	FREESOUND_CLIENT_ID: z.string(),
	FREESOUND_API_KEY: z.string(),
});

export type WebEnv = z.infer<typeof webEnvSchema>;

const isAndroidStaticBuild = process.env.OPENCUT_ANDROID_STATIC === "1";

export const webEnv = isAndroidStaticBuild
	? webEnvSchema.parse({
			NODE_ENV: process.env.NODE_ENV ?? "production",
			ANALYZE: process.env.ANALYZE,
			NEXT_RUNTIME: process.env.NEXT_RUNTIME,
			NEXT_PUBLIC_SITE_URL:
				process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
			NEXT_PUBLIC_MARBLE_API_URL:
				process.env.NEXT_PUBLIC_MARBLE_API_URL ?? "https://api.marblecms.com",
			DATABASE_URL:
				process.env.DATABASE_URL ?? "postgresql://local:local@localhost:5432/local",
			BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "android-static-build",
			UPSTASH_REDIS_REST_URL:
				process.env.UPSTASH_REDIS_REST_URL ?? "https://localhost.invalid",
			UPSTASH_REDIS_REST_TOKEN:
				process.env.UPSTASH_REDIS_REST_TOKEN ?? "android-static-build",
			MARBLE_WORKSPACE_KEY:
				process.env.MARBLE_WORKSPACE_KEY ?? "android-static-build",
			FREESOUND_CLIENT_ID: process.env.FREESOUND_CLIENT_ID ?? "android-static-build",
			FREESOUND_API_KEY: process.env.FREESOUND_API_KEY ?? "android-static-build",
		})
	: webEnvSchema.parse(process.env);
