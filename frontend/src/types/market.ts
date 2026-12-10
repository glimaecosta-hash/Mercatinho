export interface Product {
  id: number;
  name: string;
  priceInCents: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItemResponse {
  id: number;
  productId: number;
  quantity: number;
  unitPriceInCents: number;
  product?: {
    id: number;
    name: string;
  };
}

export interface Order {
  id: number;
  totalInCents: number;
  createdAt: string;
  items: OrderItemResponse[];
}