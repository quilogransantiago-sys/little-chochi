import { api } from './client';
import type { ApiListResponse, MensajeContacto } from '../types';

export interface ContactInput {
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
  producto_id?: number;
}

export const contactApi = {
  send(input: ContactInput) {
    // Público, pero si hay token se adjunta para asociar la consulta al usuario.
    return api.post<{ ok: boolean; mensaje: string; id: number }>('/contact', input, true);
  },

  list(estado?: 'nueva' | 'respondida') {
    return api.get<ApiListResponse<MensajeContacto>>(`/contact${estado ? `?estado=${estado}` : ''}`);
  },

  updateEstado(id: number, estado: 'nueva' | 'respondida') {
    return api.patch<{ ok: boolean; mensaje: string }>(`/contact/${id}`, { estado });
  },
};
