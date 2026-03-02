import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { z } from "zod";

const envDir = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(envDir, "../../../.env");
const rootTestEnvPath = path.resolve(envDir, "../../../.env.test");

// Prefer already-provided env vars (CI / Vitest test.env), then load from file.
if (!process.env.DATABASE_URL) {
    const isTest =
        process.env.NODE_ENV === "test" || process.env.VITEST === "true";
    const envPath =
        isTest && existsSync(rootTestEnvPath) ? rootTestEnvPath : rootEnvPath;
    if (existsSync(envPath)) {
        config({ path: envPath });
    }
}

const schema = z.object({
    DATABASE_URL: z.string(),
});

export type Env = z.output<typeof schema>;

export type EnvInput = z.input<typeof schema>;

export const getDbEnv = (): Env => schema.parse(process.env);

export const env = getDbEnv();
