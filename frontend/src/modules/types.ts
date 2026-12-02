/** Tipos compartidos entre el frontend y la API. */

export type Rol = 'admin' | 'editor' | 'cliente';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  activo?: boolean;
  rol_id?: number;
  creado_en?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion?: string | null;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  imagen_url?: string | null;
  disponible: boolean;
  es_ejemplo: boolean;
  creado_en?: string;
  actualizado_en?: string;
  categoria_id: number;
  categoria: string;
  categoria_slug: string;
}

export interface PedidoItem {
  id: number;
  cantidad: number;
  precio_unitario: number;
  producto_id?: number;
  producto?: string;
}

export interface Pedido {
  id: number;
  total: number;
  estado: string;
  creado_en: string;
  usuario_id?: number;
  usuario?: string;
  usuario_email?: string;
  cant_items?: number;
  cant_unidades?: number;
  items?: PedidoItem[];
}

export interface MensajeContacto {
  id: number;
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
  respuesta?: string | null;
  respuesta_usuario?: string | null;
  estado: 'nueva' | 'respondida';
  creado_en: string;
  producto_id?: number | null;
  producto?: string | null;
  usuario_id?: number | null;
  usuario?: string | null;
  usuario_email?: string | null;
}

export interface AuthResponse {
  ok: boolean;
  usuario: Usuario;
  accessToken: string;
  refreshToken: string;
}

export interface ApiListResponse<T> {
  ok: boolean;
  data: T[];
}
