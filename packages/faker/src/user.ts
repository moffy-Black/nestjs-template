import { faker } from "@faker-js/faker";
import type { User } from "@repo/model/user";

export function fakeUser(overrides: Partial<User> = {}): User {
    return {
        id: overrides.id ?? faker.string.uuid(),
        name: overrides.name ?? faker.person.fullName(),
        email: overrides.email ?? faker.internet.email().toLowerCase(),
    };
}
