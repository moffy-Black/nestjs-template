import { beforeEach, describe, expect, it, vi } from "vitest";
import { UsersController } from "../../controller/users.controller";
import { UsersService } from "../../service/users.service";

describe("UsersController", () => {
    let usersController: UsersController;
    let usersService: UsersService;

    beforeEach(() => {
        usersService = {
            create: vi.fn(),
            findAll: vi.fn(),
            findById: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        } satisfies UsersService;
        usersController = new UsersController(usersService);
    });

    describe("create", () => {
        it("should call usersService.create and return the result", async () => {
            const body = { name: "Taro", email: "taro@example.com" };
            const result = { id: "u1", ...body };
            vi.spyOn(usersService, "create").mockResolvedValue(result);

            await expect(usersController.create(body)).resolves.toEqual(result);
            expect(usersService.create).toHaveBeenCalledWith(body);
        });
    });

    describe("findAll", () => {
        it("should return an array of users", async () => {
            const users = [{ name: "Taro" }, { name: "Jiro" }];
            vi.spyOn(usersService, "findAll").mockResolvedValue(users);

            await expect(usersController.findAll()).resolves.toEqual({ users });
        });
    });

    describe("findById", () => {
        it("should call usersService.findById and return the result", async () => {
            const result = {
                id: "u1",
                name: "Taro",
                email: "taro@example.com",
            };
            vi.spyOn(usersService, "findById").mockResolvedValue(result);

            await expect(
                usersController.findById({ id: "u1" }),
            ).resolves.toEqual(result);
            expect(usersService.findById).toHaveBeenCalledWith("u1");
        });
    });

    describe("update", () => {
        it("should call usersService.update and return the result", async () => {
            const body = { name: "Jiro" };
            const result = {
                id: "u1",
                name: "Jiro",
                email: "taro@example.com",
            };
            vi.spyOn(usersService, "update").mockResolvedValue(result);

            await expect(
                usersController.update({ id: "u1", ...body }),
            ).resolves.toEqual(result);
            expect(usersService.update).toHaveBeenCalledWith("u1", body);
        });
    });

    describe("delete", () => {
        it("should call usersService.delete", async () => {
            vi.spyOn(usersService, "delete").mockResolvedValue(undefined);

            await expect(usersController.delete({ id: "u1" })).resolves.toEqual(
                {
                    success: true,
                },
            );
            expect(usersService.delete).toHaveBeenCalledWith("u1");
        });
    });
});
