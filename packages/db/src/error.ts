export type DbErrorType = "UNIQUE_VIOLATION" | "NOT_FOUND" | "UNKNOWN";

export class DbError extends Error {
    constructor(
        readonly type: DbErrorType,
        message: string,
        readonly cause?: unknown,
    ) {
        super(message);
        this.name = "DbError";
    }
}

export function uniqueViolationError(cause?: unknown): DbError {
    return new DbError(
        "UNIQUE_VIOLATION",
        "Unique constraint violation",
        cause,
    );
}

export function notFoundError(message: string): DbError {
    return new DbError("NOT_FOUND", message);
}

export function unknownDbError(message: string, cause?: unknown): DbError {
    return new DbError("UNKNOWN", message, cause);
}

export function toDbError(error: unknown): DbError {
    if (error instanceof DbError) {
        return error;
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
    ) {
        return uniqueViolationError(error);
    }

    return unknownDbError("Unexpected DB error", error);
}
