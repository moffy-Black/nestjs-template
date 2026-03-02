import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { defineConfig } from "vitest/config";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(dirname, "../../.env.test");
const parsedEnv = dotenv.config({ path: rootEnvPath }).parsed ?? {};
const databaseUrl = parsedEnv.DATABASE_URL;
if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set in .env.test");
}

export default defineConfig({
    test: {
        watch: false,
        globals: true,
        environment: "node",
        include: ["test/**/*.test.ts"],
        env: {
            ...parsedEnv,
            NODE_ENV: "test",
            DATABASE_URL: databaseUrl,
        },
    },
});
