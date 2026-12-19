import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ArrendadorItem } from '../../core/models/catalogo.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-arrendadores',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './arrendadores.component.html',
  styleUrl: './arrendadores.component.scss'
})
export class ArrendadoresComponent {
  private catalogoService = inject(CatalogoService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  arrendadores = signal<ArrendadorItem[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    email: [''],
    telefono: ['']
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogoService.getArrendadores().subscribe({
      next: (a) => {
        this.arrendadores.set(a);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de arrendadores.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', email: '', telefono: '' });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(id: number): void {
    const arrendador = this.arrendadores().find((a) => a.id === id);
    if (!arrendador) return;

    this.editandoId.set(id);
    this.form.reset({
      nombre: arrendador.nombre,
      email: arrendador.email ?? '',
      telefono: arrendador.telefono ?? ''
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
    const dto = { nombre: valor.nombre, email: valor.email || null, telefono: valor.telefono || null };

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.catalogoService.updateArrendador(id, dto) : this.catalogoService.createArrendador(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar el arrendador.');
      }
    });
  }

  eliminar(id: number, nombre: string): void {
    if (!confirm(`¿Eliminar al arrendador "${nombre}"? Esta acción no se puede deshacer.`)) return;

    this.catalogoService.deleteArrendador(id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar el arrendador.')
    });
  }
}
