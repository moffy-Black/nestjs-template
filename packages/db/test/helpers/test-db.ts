import { Client } from "pg";
import { z } from "zod";

const envSchema = z.object({
    DATABASE_URL: z.string().min(1),
});

export async function refreshUsersTable(): Promise<void> {
    const { DATABASE_URL } = envSchema.parse(process.env);
    const testDatabaseUrl = DATABASE_URL;
    const client = new Client({ connectionString: testDatabaseUrl });
    await client.connect();
    try {
        await client.query('TRUNCATE TABLE "users" RESTART IDENTITY');
    } finally {
        await client.end();
    }
}
