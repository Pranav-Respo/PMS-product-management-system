import { faker } from "@faker-js/faker";
import { Prisma } from "../../src/generated/prisma/client";
type MerchantProduct = {
  id: string;
  merchantId: string;
  productId: string;
  price: Prisma.Decimal;
  stock: number;
};

export function generateOrderItems(
  merchantProducts: MerchantProduct[],
  merchantId: string,
) {
  // Only select offers belonging to this merchant
  const availableOffers = merchantProducts.filter(
    (offer) => offer.merchantId === merchantId && offer.stock > 0,
  );
  // Select between 1 and 3 offers
  const selectedOffers = faker.helpers.arrayElements(
    availableOffers,
    Math.min(faker.number.int({ min: 1, max: 3 }), availableOffers.length),
  );

  return selectedOffers.map((offer) => ({
    merchantProductId: offer.id,

    merchantProduct: {
      connect: {
        id: offer.id,
      },
    },
    quantity: faker.number.int({ min: 1, max: 3 }),
    unitPrice: offer.price,
  }));
}
