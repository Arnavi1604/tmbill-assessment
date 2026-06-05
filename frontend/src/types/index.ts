export interface OrderItem {
  id?: string;
  order_id?: string;
  item_id: string;
  qty: number;
}

export type OrderStatus = 'PLACED' | 'PREPARING' | 'COMPLETED';

export interface Order {
  id: string;
  store_id: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}

export interface OrderArchive {
  id: string;
  store_id: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: string; // JSON serialized string of items
}

export interface PaginationMeta {
  totalOrders: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface OrdersResponse {
  status: string;
  data: Order[];
  meta: PaginationMeta;
}

export interface DailyOrdersAnalytic {
  date: string;
  count: number;
}

export interface StoreRevenueAnalytic {
  store_id: string;
  revenue: number;
}

export interface TopItemAnalytic {
  item_id: string;
  qty: number;
}
