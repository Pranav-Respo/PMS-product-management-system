
export type TCreateMerchantProduct = {
  productId: string;
  price: number;
  stock: number;
};

export type TUpdateMerchantProduct = {
  price?: number;
  stock?: number;
};
