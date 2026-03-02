import { beforeEach, describe, expect, it } from "vitest";
import {
    createUser,
    deleteUser,
    findAllUsers,
    findUserById,
    updateUser,
} from "../../src/user.js";
import { refreshUsersTable } from "../helpers/test-db.js";

describe("user integration", () => {
    beforeEach(async () => {
        await refreshUsersTable();
    });

    it("ユーザーを作成してIDで取得できる", async () => {
        await createUser({
            id: "u1",
            name: "Taro",
            email: "taro@example.com",
        });

        const actual = await findUserById("u1");

        expect(actual).not.toBeNull();
        expect(actual).toMatchObject({
            id: "u1",
            name: "Taro",
            email: "taro@example.com",
        });
    });

    it("findAllUsersで作成済みユーザー一覧を取得できる", async () => {
        await createUser({
            id: "u1",
            name: "Taro",
            email: "taro@example.com",
        });
        await createUser({
            id: "u2",
            name: "Jiro",
            email: "jiro@example.com",
        });

        const users = await findAllUsers();

        expect(users).toHaveLength(2);
        expect(users.map((user) => user.id).sort()).toEqual(["u1", "u2"]);
    });

    it("updateUserで更新した値が反映される", async () => {
        await createUser({
            id: "u1",
            name: "Taro",
            email: "taro@example.com",
        });

        const updated = await updateUser("u1", {
            name: "Taro Yamada",
            email: "taro.yamada@example.com",
        });

        expect(updated).toMatchObject({
            id: "u1",
            name: "Taro Yamada",
            email: "taro.yamada@example.com",
        });
    });

    it("deleteUserでユーザーを削除できる", async () => {
        await createUser({
            id: "u1",
            name: "Taro",
            email: "taro@example.com",
        });

        await deleteUser("u1");
        const actual = await findUserById("u1");

        expect(actual).toBeNull();
    });
});
