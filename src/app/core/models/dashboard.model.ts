export interface ResumenNacional {
  sucursalesTotales: number;
  permisosVigentes: number;
  porcentajeVigentes: number;
  porVencer: number;
  porcentajePorVencer: number;
  conRetraso: number;
  porcentajeConRetraso: number;
}

export interface EstadoMapa {
  estadoId: number;
  nombre: string;
  clave: string;
  sucursalesTotales: number;
  vigentes: number;
  porVencer: number;
  conRetraso: number;
}

export type EstadoPermisoTexto = 'EnOrden' | 'PorVencer' | 'ConRetraso' | 'SinProyecto';

export interface SucursalResumen {
  id: number;
  nombre: string;
  direccion: string | null;
  municipioId: number;
  municipio: string;
  estadoPermiso: EstadoPermisoTexto;
  proximoVencimiento: string | null;
}
