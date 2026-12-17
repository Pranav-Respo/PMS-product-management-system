import { faker } from "@faker-js/faker";
import { OrderStatus } from "../../src/generated/prisma/client";
export function generateOrders(
  users: { id: string }[],
  merchants: { id: string }[],
  count: number,
) {
  return Array.from({ length: count }, () => {
    const user = faker.helpers.arrayElement(users);
    const merchant = faker.helpers.arrayElement(merchants);

    // 80% approved, 20% cancelled
    const status =
      faker.number.int({ min: 1, max: 10 }) <= 8
        ? OrderStatus.APPROVED
        : OrderStatus.CANCELLED;

    return {
      userId: user.id,
      merchantId: merchant.id,
      status,
    };
  });
}
