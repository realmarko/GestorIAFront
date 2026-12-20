export interface SucursalUpsert {
  nombre: string;
  direccion: string | null;
  municipioId: number;
}

export interface PermisoUpsert {
  sucursalId: number;
  tipoTramiteId: number;
  numeroFolio: string | null;
  fechaEmision: string | null;
  fechaVencimiento: string | null;
  estado: 'EnOrden' | 'PorVencer' | 'ConRetraso' | 'SinProyecto';
  gestorId: number | null;
}

export interface ArrendadorUpsert {
  nombre: string;
  email: string | null;
  telefono: string | null;
}

export interface ContratoUpsert {
  sucursalId: number;
  arrendadorId: number;
  rentaMensual: number;
  fechaInicio: string;
  fechaFin: string;
  predialAlCorriente: boolean;
  aguaAlCorriente: boolean;
}

export interface GestorUpsert {
  nombre: string;
  email: string | null;
  telefono: string | null;
  verificado: boolean;
}

export interface TipoTramiteUpsert {
  nombre: string;
  descripcion: string | null;
  vigenciaMeses: number;
}
