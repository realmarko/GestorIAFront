import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ArrendadorLookup,
  GestorLookup,
  MunicipioLookup,
  SucursalLookup,
  TipoTramiteLookup
} from '../models/lookup.model';

@Injectable({ providedIn: 'root' })
export class LookupService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/catalogos`;

  getMunicipios(): Observable<MunicipioLookup[]> {
    return this.http.get<MunicipioLookup[]>(`${this.baseUrl}/municipios`);
  }

  getTiposTramite(): Observable<TipoTramiteLookup[]> {
    return this.http.get<TipoTramiteLookup[]>(`${this.baseUrl}/tipos-tramite`);
  }

  getSucursales(): Observable<SucursalLookup[]> {
    return this.http.get<SucursalLookup[]>(`${this.baseUrl}/sucursales`);
  }

  getArrendadores(): Observable<ArrendadorLookup[]> {
    return this.http.get<ArrendadorLookup[]>(`${this.baseUrl}/arrendadores`);
  }

  getGestores(): Observable<GestorLookup[]> {
    return this.http.get<GestorLookup[]>(`${this.baseUrl}/gestores`);
  }
}
