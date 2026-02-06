export interface OrderItem {
  foodItemId: number;
  foodItemName?: string;
  quantity: number;
  price?: number;
}

export interface OrderRequest {
  items: OrderItem[];
}

export interface Order {
  id: number;
  username: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  createdAt: string;
}

export interface CartItem {
  foodItem: {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
  };
  quantity: number;
}
