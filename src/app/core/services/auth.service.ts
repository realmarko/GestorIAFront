import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth.model';

const TOKEN_KEY = 'gestoria_token';
const USER_KEY = 'gestoria_user';

interface UsuarioActual {
  nombre: string;
  email: string;
  rol: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = environment.apiUrl;

  private usuario = signal<UsuarioActual | null>(this.leerUsuarioGuardado());

  readonly usuarioActual = computed(() => this.usuario());
  readonly estaAutenticado = computed(() => this.usuario() !== null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'Admin');
  readonly puedeEscribir = computed(() => {
    const rol = this.usuario()?.rol;
    return rol === 'Admin' || rol === 'Gestor';
  });

  login(request: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, request).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        const usuario: UsuarioActual = { nombre: res.nombre, email: res.email, rol: res.rol };
        localStorage.setItem(USER_KEY, JSON.stringify(usuario));
        this.usuario.set(usuario);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.usuario.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private leerUsuarioGuardado(): UsuarioActual | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioActual;
    } catch {
      return null;
    }
  }
}
