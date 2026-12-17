import { faker } from "@faker-js/faker";

export function generateUsers(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    name: faker.person.fullName(),
    email: `user${index}_${faker.string.uuid()}@example.com`,
    passwordHash: "",
  }));
}