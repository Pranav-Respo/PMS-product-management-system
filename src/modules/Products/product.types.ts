
export type TCreateProductData = {
  name: string;
  categoryId: string;
  description?: string | null;
};

export type TUpdateProductData = {
  name?: string;
  categoryId?: string;
  description?: string | null;
};
