export interface Permiso {
  id: number;
  sucursal: string;
  municipio: string;
  tipoTramite: string;
  numeroFolio: string | null;
  fechaEmision: string | null;
  fechaVencimiento: string | null;
  estado: string;
  gestor: string | null;
}

export interface GestorItem {
  id: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  verificado: boolean;
  permisosAsignados: number;
}

export interface ArrendadorItem {
  id: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  contratosActivos: number;
}

export interface TipoTramiteItem {
  id: number;
  nombre: string;
  descripcion: string | null;
  vigenciaMeses: number;
  permisosAsociados: number;
}

export interface ContratoItem {
  id: number;
  sucursal: string;
  arrendador: string;
  rentaMensual: number;
  fechaInicio: string;
  fechaFin: string;
  predialAlCorriente: boolean;
  aguaAlCorriente: boolean;
}
