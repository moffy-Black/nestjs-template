import { Controller } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from "class-validator";
import { UsersService } from "../service/users.service.js";

class CreateUserRequest {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name!: string;

    @IsEmail()
    @MaxLength(255)
    email!: string;
}

class UpdateUserRequest {
    @IsString()
    @IsNotEmpty()
    id!: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    name?: string;

    @IsOptional()
    @IsEmail()
    @MaxLength(255)
    email?: string;
}

class FindByIdRequest {
    @IsString()
    @IsNotEmpty()
    id!: string;
}

class DeleteUserRequest {
    @IsString()
    @IsNotEmpty()
    id!: string;
}

@Controller()
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @GrpcMethod("UsersService", "CreateUser")
    async create(data: CreateUserRequest) {
        return this.usersService.create(data);
    }

    @GrpcMethod("UsersService", "FindAllUsers")
    async findAll() {
        const users = await this.usersService.findAll();
        return { users };
    }

    @GrpcMethod("UsersService", "FindUserById")
    async findById(data: FindByIdRequest) {
        return this.usersService.findById(data.id);
    }

    @GrpcMethod("UsersService", "UpdateUser")
    async update(data: UpdateUserRequest) {
        const { id, ...body } = data;
        return this.usersService.update(id, body);
    }

    @GrpcMethod("UsersService", "DeleteUser")
    async delete(data: DeleteUserRequest): Promise<{ success: true }> {
        await this.usersService.delete(data.id);
        return { success: true };
    }
}
