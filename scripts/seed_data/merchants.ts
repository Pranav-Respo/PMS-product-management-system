import { faker } from "@faker-js/faker";

export function generateMerchants(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    name: faker.company.name(),
    email: `merchant${index}_${faker.string.uuid()}@example.com`,
    passwordHash: "",
  }));
}