import { fileURLToPath } from "node:url";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Transport } from "@nestjs/microservices";
import { AppModule } from "./app.module.js";

async function bootstrap(): Promise<void> {
    const protoPath = fileURLToPath(
        new URL("./proto/users.proto", import.meta.url),
    );

    const app = await NestFactory.createMicroservice(AppModule, {
        transport: Transport.GRPC,
        options: {
            package: "users",
            protoPath,
            url: "0.0.0.0:50051",
        },
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    await app.listen();
}

void bootstrap();
