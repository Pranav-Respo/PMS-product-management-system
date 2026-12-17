
import { faker } from "@faker-js/faker";

export function generateMerchantProducts(
  merchants: { id: string }[],
  products: { id: string }[]
) {
  const offers = [];

  for (const merchant of merchants) {
    // Select 4 different products for this merchant
    const selectedProducts = faker.helpers.arrayElements(
      products,
      4
    );

    for (const product of selectedProducts) {
      offers.push({
        merchantId: merchant.id,
        productId: product.id,
        price: faker.number.float({
          min: 100,
          max: 100000,
          fractionDigits: 2,
        }),
        stock: faker.number.int({
          min: 5,
          max: 100,
        }),
      });
    }
  }

  return offers;
}
