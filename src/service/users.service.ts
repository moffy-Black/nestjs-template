import { randomUUID } from "node:crypto";
import {
    ConflictException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import {
    DbError,
    createUser,
    deleteUser,
    findAllUsers,
    findUserById,
    updateUser,
} from "@repo/db/user";
import { toUserModel } from "@repo/model/helper/user";
import type { User } from "@repo/model/user";
import { ResultAsync, errAsync, okAsync } from "neverthrow";
import { pick, pipe } from "remeda";

function toServiceError(error: unknown): Error {
    if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
    ) {
        return error;
    }

    if (error instanceof DbError) {
        if (error.type === "NOT_FOUND") {
            return new NotFoundException(error.message);
        }
        if (error.type === "UNIQUE_VIOLATION") {
            return new ConflictException("Email already exists");
        }

        return error;
    }

    return error instanceof Error ? error : new Error("Unexpected error");
}

function unwrapOrThrow<T>(result: ResultAsync<T, Error>): Promise<T> {
    return result.match(
        (value) => value,
        (error) => {
            throw error;
        },
    );
}

@Injectable()
export class UsersService {
    async create(input: { name: string; email: string }): Promise<User> {
        return unwrapOrThrow(
            ResultAsync.fromPromise(
                createUser({
                    id: randomUUID(),
                    name: input.name,
                    email: input.email,
                }),
                (error) => toServiceError(error),
            ).map(toUserModel),
        );
    }

    async findAll(): Promise<Array<Pick<User, "name">>> {
        return unwrapOrThrow(
            ResultAsync.fromPromise(findAllUsers(), (error) =>
                toServiceError(error),
            ).map((users) =>
                pipe(
                    users,
                    (rows) => rows.map(toUserModel),
                    (models) => models.map((model) => pick(model, ["name"])),
                ),
            ),
        );
    }

    async findById(id: string): Promise<User> {
        return unwrapOrThrow(
            ResultAsync.fromPromise(findUserById(id), (error) =>
                toServiceError(error),
            )
                .andThen((user) =>
                    user
                        ? okAsync(user)
                        : errAsync(new NotFoundException("User not found")),
                )
                .map(toUserModel)
                .mapErr((error) => toServiceError(error)),
        );
    }

    async update(
        id: string,
        input: {
            name?: string;
            email?: string;
        },
    ): Promise<User> {
        return unwrapOrThrow(
            ResultAsync.fromPromise(findUserById(id), (error) =>
                toServiceError(error),
            )
                .andThen((user) =>
                    user
                        ? okAsync(user)
                        : errAsync(new NotFoundException("User not found")),
                )
                .andThen(() =>
                    ResultAsync.fromPromise(updateUser(id, input), (error) =>
                        toServiceError(error),
                    ),
                )
                .map(toUserModel)
                .mapErr((error) => toServiceError(error)),
        );
    }

    async delete(id: string): Promise<void> {
        return unwrapOrThrow(
            ResultAsync.fromPromise(findUserById(id), (error) =>
                toServiceError(error),
            )
                .andThen((user) =>
                    user
                        ? okAsync(user)
                        : errAsync(new NotFoundException("User not found")),
                )
                .andThen(() =>
                    ResultAsync.fromPromise(deleteUser(id), (error) =>
                        toServiceError(error),
                    ),
                )
                .map(() => undefined)
                .mapErr((error) => toServiceError(error)),
        );
    }
}
