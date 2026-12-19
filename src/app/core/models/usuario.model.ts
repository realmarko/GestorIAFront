export type RolUsuario = 'Admin' | 'Gestor' | 'Lector';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface UsuarioCreate {
  nombre: string;
  email: string;
  password: string;
  rol: RolUsuario;
}

export interface UsuarioUpdate {
  nombre: string;
  rol: RolUsuario;
  nuevaPassword: string | null;
}
