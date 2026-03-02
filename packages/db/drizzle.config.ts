import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDbEnv } from "@repo/env/db";
import type { Config } from "drizzle-kit";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const { DATABASE_URL: databaseUrl } = getDbEnv();

export default {
    schema: path.resolve(dirname, "./src/schema.ts"),
    out: path.resolve(dirname, "./drizzle"),
    dialect: "postgresql",
    dbCredentials: {
        url: databaseUrl,
    },
} satisfies Config;
