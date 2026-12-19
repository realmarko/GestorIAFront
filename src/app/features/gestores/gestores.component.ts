import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { GestorItem } from '../../core/models/catalogo.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-gestores',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestores.component.html',
  styleUrl: './gestores.component.scss'
})
export class GestoresComponent {
  private catalogoService = inject(CatalogoService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  gestores = signal<GestorItem[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    email: [''],
    telefono: [''],
    verificado: [false]
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogoService.getGestores().subscribe({
      next: (g) => {
        this.gestores.set(g);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de gestores.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', email: '', telefono: '', verificado: false });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(id: number): void {
    const gestor = this.gestores().find((g) => g.id === id);
    if (!gestor) return;

    this.editandoId.set(id);
    this.form.reset({
      nombre: gestor.nombre,
      email: gestor.email ?? '',
      telefono: gestor.telefono ?? '',
      verificado: gestor.verificado
    });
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
    const dto = {
      nombre: valor.nombre,
      email: valor.email || null,
      telefono: valor.telefono || null,
      verificado: valor.verificado
    };

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.catalogoService.updateGestor(id, dto) : this.catalogoService.createGestor(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar el gestor.');
      }
    });
  }

  eliminar(id: number, nombre: string): void {
    if (!confirm(`¿Eliminar al gestor "${nombre}"? Esta acción no se puede deshacer.`)) return;

    this.catalogoService.deleteGestor(id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar el gestor.')
    });
  }
}
