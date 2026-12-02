import { api } from './client';
import type { ApiListResponse, MensajeContacto } from '../types';

export interface ContactInput {
  asunto: string;
  mensaje: string;
  producto_id?: number;
}

export const contactApi = {
  send(input: ContactInput) {
    // Requiere login: la consulta se asocia a la cuenta del usuario.
    return api.post<{ ok: boolean; mensaje: string; id: number }>('/contact', input);
  },

  list(estado?: 'nueva' | 'respondida') {
    return api.get<ApiListResponse<MensajeContacto>>(`/contact${estado ? `?estado=${estado}` : ''}`);
  },

  listMine() {
    return api.get<ApiListResponse<MensajeContacto>>('/contact/mine');
  },

  updateEstado(id: number, estado: 'nueva' | 'respondida') {
    return api.patch<{ ok: boolean; mensaje: string }>(`/contact/${id}`, { estado });
  },

  respond(id: number, respuesta: string) {
    return api.patch<{ ok: boolean; mensaje: string }>(`/contact/${id}/respuesta`, { respuesta });
  },

  reply(id: number, mensaje: string) {
    return api.post<{ ok: boolean; mensaje: string }>(`/contact/${id}/reply`, { mensaje });
  },
};
