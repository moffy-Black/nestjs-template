import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
} from "@nestjs/common";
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
    @IsOptional()
    @IsString()
    @MaxLength(100)
    name?: string;

    @IsOptional()
    @IsEmail()
    @MaxLength(255)
    email?: string;
}

@Controller("users")
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Post()
    async create(@Body() body: CreateUserRequest) {
        return this.usersService.create(body);
    }

    @Get()
    async findAll() {
        return this.usersService.findAll();
    }

    @Get(":id")
    async findById(@Param("id") id: string) {
        return this.usersService.findById(id);
    }

    @Patch(":id")
    async update(@Param("id") id: string, @Body() body: UpdateUserRequest) {
        return this.usersService.update(id, body);
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    async delete(@Param("id") id: string): Promise<void> {
        await this.usersService.delete(id);
    }
}
