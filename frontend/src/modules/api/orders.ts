import { api } from './client';
import type { ApiListResponse, Pedido } from '../types';

export interface OrderItemInput {
  producto_id: number;
  cantidad: number;
}

export const ordersApi = {
  create(items: OrderItemInput[]) {
    return api.post<{ ok: boolean; mensaje: string; data: { id: number; total: number } }>('/orders', { items });
  },

  list() {
    return api.get<ApiListResponse<Pedido>>('/orders');
  },

  get(id: number | string) {
    return api.get<{ ok: boolean; data: Pedido }>(`/orders/${id}`);
  },
};
