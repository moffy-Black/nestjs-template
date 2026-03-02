import { eq } from "drizzle-orm";
import { ResultAsync, errAsync, okAsync } from "neverthrow";
import { db } from "./client.js";
import { DbError, notFoundError, toDbError, unknownDbError } from "./error.js";
import { usersTable } from "./schema.js";

export { DbError, type DbErrorType } from "./error.js";

export type UserRecord = {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
};

function unwrapOrThrow<T>(result: ResultAsync<T, DbError>): Promise<T> {
    return result.match(
        (value) => value,
        (error) => {
            throw error;
        },
    );
}

export async function createUser(input: {
    id: string;
    name: string;
    email: string;
}): Promise<UserRecord> {
    const now = new Date();
    return unwrapOrThrow(
        ResultAsync.fromPromise(
            db
                .insert(usersTable)
                .values({
                    id: input.id,
                    name: input.name,
                    email: input.email,
                    createdAt: now,
                    updatedAt: now,
                })
                .returning(),
            (error) => toDbError(error),
        ).andThen(([created]) =>
            created
                ? okAsync(created)
                : errAsync(unknownDbError("Failed to create user")),
        ),
    );
}

export async function findAllUsers(): Promise<UserRecord[]> {
    return unwrapOrThrow(
        ResultAsync.fromPromise(db.select().from(usersTable), (error) =>
            toDbError(error),
        ),
    );
}

export async function findUserById(id: string): Promise<UserRecord | null> {
    return unwrapOrThrow(
        ResultAsync.fromPromise(
            db.select().from(usersTable).where(eq(usersTable.id, id)),
            (error) => toDbError(error),
        ).map(([user]) => user ?? null),
    );
}

export async function updateUser(
    id: string,
    input: { name?: string; email?: string },
): Promise<UserRecord> {
    const updates: { name?: string; email?: string; updatedAt: Date } = {
        updatedAt: new Date(),
    };

    if (input.name !== undefined) {
        updates.name = input.name;
    }

    if (input.email !== undefined) {
        updates.email = input.email;
    }

    return unwrapOrThrow(
        ResultAsync.fromPromise(
            db
                .update(usersTable)
                .set(updates)
                .where(eq(usersTable.id, id))
                .returning(),
            (error) => toDbError(error),
        ).andThen(([updated]) =>
            updated
                ? okAsync(updated)
                : errAsync(notFoundError("User not found")),
        ),
    );
}

export async function deleteUser(id: string): Promise<void> {
    return unwrapOrThrow(
        ResultAsync.fromPromise(
            db.delete(usersTable).where(eq(usersTable.id, id)),
            (error) => toDbError(error),
        ).map(() => undefined),
    );
}
