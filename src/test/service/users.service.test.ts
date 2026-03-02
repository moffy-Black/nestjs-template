import { randomUUID } from "node:crypto";
import { faker } from "@faker-js/faker";
import {
    DbError,
    createUser,
    deleteUser,
    findAllUsers,
    findUserById,
    updateUser,
} from "@repo/db/user";
import { fakeUser } from "@repo/faker/user";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UsersService } from "../../service/users.service";

vi.mock("node:crypto", () => ({
    randomUUID: vi.fn(),
}));

vi.mock("@repo/db/user", () => ({
    DbError: class DbError extends Error {
        constructor(
            readonly type: string,
            message: string,
        ) {
            super(message);
            this.name = "DbError";
        }
    },
    createUser: vi.fn(),
    deleteUser: vi.fn(),
    findAllUsers: vi.fn(),
    findUserById: vi.fn(),
    updateUser: vi.fn(),
}));

vi.mock("@repo/model/helper/user", () => ({
    toUserModel: vi.fn((user: { id: string; name: string; email: string }) => ({
        id: user.id,
        name: user.name,
        email: user.email,
    })),
}));

describe("UsersService", () => {
    const service = new UsersService();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("createはUUIDを付与して作成しUserモデルに整形して返す", async () => {
        const user = fakeUser();

        vi.mocked(randomUUID).mockReturnValue(
            user.id as `${string}-${string}-${string}-${string}-${string}`,
        );
        vi.mocked(createUser).mockResolvedValue({
            ...user,
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });

        const actual = await service.create({
            name: user.name,
            email: user.email,
        });

        expect(createUser).toHaveBeenCalledWith(user);
        expect(actual).toEqual(user);
    });

    it("createはDBのUNIQUE_VIOLATIONをConflictExceptionに変換する", async () => {
        vi.mocked(createUser).mockRejectedValue(
            new DbError("UNIQUE_VIOLATION", "Unique constraint violation"),
        );

        await expect(
            service.create({ name: "Taro", email: "taro@example.com" }),
        ).rejects.toMatchObject({
            name: "ConflictException",
            message: "Email already exists",
        });
    });

    it("findAllはDBの配列からnameのみを返す", async () => {
        const user1 = fakeUser();
        const user2 = fakeUser();
        vi.mocked(findAllUsers).mockResolvedValue([
            {
                ...user1,
                createdAt: faker.date.recent(),
                updatedAt: faker.date.recent(),
            },
            {
                ...user2,
                createdAt: faker.date.recent(),
                updatedAt: faker.date.recent(),
            },
        ]);

        const actual = await service.findAll();

        expect(actual).toEqual([{ name: user1.name }, { name: user2.name }]);
    });

    it("findByIdは未存在時にNotFoundExceptionを投げる", async () => {
        vi.mocked(findUserById).mockResolvedValue(null);

        await expect(service.findById("missing")).rejects.toMatchObject({
            name: "NotFoundException",
            message: "User not found",
        });
    });

    it("findByIdは取得したユーザーをUserモデルに整形して返す", async () => {
        const user = fakeUser();
        vi.mocked(findUserById).mockResolvedValue({
            ...user,
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });

        const actual = await service.findById("u1");

        expect(actual).toEqual(user);
    });

    it("updateは対象が未存在のときNotFoundExceptionを投げる", async () => {
        vi.mocked(findUserById).mockResolvedValue(null);

        await expect(
            service.update("missing", { name: "Jiro" }),
        ).rejects.toMatchObject({
            name: "NotFoundException",
            message: "User not found",
        });
        expect(updateUser).not.toHaveBeenCalled();
    });

    it("updateはDBのUNIQUE_VIOLATIONをConflictExceptionに変換する", async () => {
        vi.mocked(findUserById).mockResolvedValue({
            ...fakeUser(),
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });
        vi.mocked(updateUser).mockRejectedValue(
            new DbError("UNIQUE_VIOLATION", "Unique constraint violation"),
        );

        await expect(
            service.update("u1", { email: "jiro@example.com" }),
        ).rejects.toMatchObject({
            name: "ConflictException",
            message: "Email already exists",
        });
    });

    it("updateはDBのNOT_FOUNDをNotFoundExceptionに変換する", async () => {
        vi.mocked(findUserById).mockResolvedValue({
            ...fakeUser(),
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });
        vi.mocked(updateUser).mockRejectedValue(
            new DbError("NOT_FOUND", "User not found"),
        );

        await expect(
            service.update("u1", { email: "jiro@example.com" }),
        ).rejects.toMatchObject({
            name: "NotFoundException",
            message: "User not found",
        });
    });

    it("updateは更新結果をUserモデルに整形して返す", async () => {
        const user = fakeUser();
        const updatedUser = fakeUser();

        vi.mocked(findUserById).mockResolvedValue({
            ...user,
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });
        vi.mocked(updateUser).mockResolvedValue({
            ...updatedUser,
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });

        const actual = await service.update(updatedUser.id, {
            name: updatedUser.name,
            email: updatedUser.email,
        });

        expect(updateUser).toHaveBeenCalledWith(updatedUser.id, {
            name: updatedUser.name,
            email: updatedUser.email,
        });
        expect(actual).toEqual(updatedUser);
    });

    it("deleteは対象が未存在のときNotFoundExceptionを投げる", async () => {
        vi.mocked(findUserById).mockResolvedValue(null);

        await expect(service.delete("missing")).rejects.toMatchObject({
            name: "NotFoundException",
            message: "User not found",
        });
        expect(deleteUser).not.toHaveBeenCalled();
    });

    it("deleteは存在確認後に削除処理を呼び出す", async () => {
        vi.mocked(findUserById).mockResolvedValue({
            ...fakeUser(),
            createdAt: faker.date.recent(),
            updatedAt: faker.date.recent(),
        });
        vi.mocked(deleteUser).mockResolvedValue(undefined);

        await service.delete("u1");

        expect(deleteUser).toHaveBeenCalledWith("u1");
    });
});
