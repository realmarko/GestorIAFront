import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ArrendadorItem, ContratoItem, GestorItem, Permiso, TipoTramiteItem } from '../models/catalogo.model';
import {
  ArrendadorUpsert,
  ContratoUpsert,
  GestorUpsert,
  PermisoUpsert,
  TipoTramiteUpsert
} from '../models/upsert.model';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getPermisos(estado?: string): Observable<Permiso[]> {
    const url = estado
      ? `${this.baseUrl}/permisos?estado=${encodeURIComponent(estado)}`
      : `${this.baseUrl}/permisos`;
    return this.http.get<Permiso[]>(url);
  }

  createPermiso(dto: PermisoUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/permisos`, dto);
  }

  updatePermiso(id: number, dto: PermisoUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/permisos/${id}`, dto);
  }

  deletePermiso(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/permisos/${id}`);
  }

  getGestores(): Observable<GestorItem[]> {
    return this.http.get<GestorItem[]>(`${this.baseUrl}/gestores`);
  }

  createGestor(dto: GestorUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/gestores`, dto);
  }

  updateGestor(id: number, dto: GestorUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/gestores/${id}`, dto);
  }

  deleteGestor(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/gestores/${id}`);
  }

  getArrendadores(): Observable<ArrendadorItem[]> {
    return this.http.get<ArrendadorItem[]>(`${this.baseUrl}/arrendadores`);
  }

  createArrendador(dto: ArrendadorUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/arrendadores`, dto);
  }

  updateArrendador(id: number, dto: ArrendadorUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/arrendadores/${id}`, dto);
  }

  deleteArrendador(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/arrendadores/${id}`);
  }

  getContratos(): Observable<ContratoItem[]> {
    return this.http.get<ContratoItem[]>(`${this.baseUrl}/contratos`);
  }

  createContrato(dto: ContratoUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/contratos`, dto);
  }

  updateContrato(id: number, dto: ContratoUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/contratos/${id}`, dto);
  }

  deleteContrato(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/contratos/${id}`);
  }

  getTiposTramite(): Observable<TipoTramiteItem[]> {
    return this.http.get<TipoTramiteItem[]>(`${this.baseUrl}/tipostramite`);
  }

  createTipoTramite(dto: TipoTramiteUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/tipostramite`, dto);
  }

  updateTipoTramite(id: number, dto: TipoTramiteUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/tipostramite/${id}`, dto);
  }

  deleteTipoTramite(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/tipostramite/${id}`);
  }
}
