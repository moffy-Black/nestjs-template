import type { User } from "../src/user.js";

export function toUserModel(user: {
    id: string;
    name: string;
    email: string;
}): User {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
    };
}
