import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsuariosService } from '../../core/services/usuarios.service';
import { AuthService } from '../../core/services/auth.service';
import { RolUsuario, Usuario } from '../../core/models/usuario.model';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss'
})
export class UsuariosComponent {
  private usuariosService = inject(UsuariosService);
  authService = inject(AuthService);
  private fb = inject(FormBuilder);

  usuarios = signal<Usuario[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  readonly rolLabel: Record<RolUsuario, string> = {
    Admin: 'Administrador',
    Gestor: 'Gestor',
    Lector: 'Solo lectura'
  };

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    rol: ['Lector' as RolUsuario, Validators.required]
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.usuariosService.getAll().subscribe({
      next: (u) => {
        this.usuarios.set(u);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de usuarios.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', email: '', password: '', rol: 'Lector' });
    this.form.get('email')?.enable();
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(u: Usuario): void {
    this.editandoId.set(u.id);
    this.form.reset({ nombre: u.nombre, email: u.email, password: '', rol: u.rol });
    this.form.get('email')?.disable();
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  cerrarForm(): void {
    this.mostrarForm.set(false);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.form.getRawValue();
    const id = this.editandoId();

    this.guardando.set(true);
    this.formError.set(null);

    const obs = id
      ? this.usuariosService.update(id, { nombre: valor.nombre, rol: valor.rol, nuevaPassword: valor.password || null })
      : this.usuariosService.create({ nombre: valor.nombre, email: valor.email, password: valor.password, rol: valor.rol });

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.formError.set(err?.error?.message ?? 'No se pudo guardar el usuario.');
      }
    });
  }

  eliminar(u: Usuario): void {
    if (!confirm(`¿Eliminar al usuario "${u.nombre}"? Esta acción no se puede deshacer.`)) return;

    this.usuariosService.delete(u.id).subscribe({
      next: () => this.cargar(),
      error: (err) => this.error.set(err?.error?.message ?? 'No se pudo eliminar el usuario.')
    });
  }
}
