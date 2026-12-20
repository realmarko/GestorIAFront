import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EstadoMapa, ResumenNacional, SucursalResumen } from '../models/dashboard.model';
import { SucursalUpsert } from '../models/upsert.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getResumen(): Observable<ResumenNacional> {
    return this.http.get<ResumenNacional>(`${this.baseUrl}/dashboard/resumen`);
  }

  getPorEstado(): Observable<EstadoMapa[]> {
    return this.http.get<EstadoMapa[]>(`${this.baseUrl}/dashboard/por-estado`);
  }

  getSucursales(filtro?: { municipio?: string; estadoId?: number }): Observable<SucursalResumen[]> {
    const params = new URLSearchParams();
    if (filtro?.municipio) params.set('municipio', filtro.municipio);
    if (filtro?.estadoId) params.set('estadoId', String(filtro.estadoId));
    const query = params.toString();
    return this.http.get<SucursalResumen[]>(`${this.baseUrl}/sucursales${query ? '?' + query : ''}`);
  }

  createSucursal(dto: SucursalUpsert): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/sucursales`, dto);
  }

  updateSucursal(id: number, dto: SucursalUpsert): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/sucursales/${id}`, dto);
  }

  deleteSucursal(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/sucursales/${id}`);
  }
}
