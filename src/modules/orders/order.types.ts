
export type TCreateOrderItem = {
  merchantProductId: string;
  quantity: number;
};

export type TCreateOrder = {
  merchantId: string;
  items: TCreateOrderItem[];
};

export type TUpdateOrderStatus = {
  status: "APPROVED" | "CANCELLED";
};
