import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { TipoTramiteItem } from '../../core/models/catalogo.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-configuracion',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.scss'
})
export class ConfiguracionComponent {
  private catalogoService = inject(CatalogoService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  tiposTramite = signal<TipoTramiteItem[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    descripcion: [''],
    vigenciaMeses: [12, [Validators.required, Validators.min(1)]]
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogoService.getTiposTramite().subscribe({
      next: (t) => {
        this.tiposTramite.set(t);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el catálogo de tipos de trámite.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', descripcion: '', vigenciaMeses: 12 });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(id: number): void {
    const tipo = this.tiposTramite().find((t) => t.id === id);
    if (!tipo) return;

    this.editandoId.set(id);
    this.form.reset({
      nombre: tipo.nombre,
      descripcion: tipo.descripcion ?? '',
      vigenciaMeses: tipo.vigenciaMeses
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
      descripcion: valor.descripcion || null,
      vigenciaMeses: valor.vigenciaMeses
    };

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.catalogoService.updateTipoTramite(id, dto) : this.catalogoService.createTipoTramite(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar el tipo de trámite.');
      }
    });
  }

  eliminar(id: number, nombre: string): void {
    if (!confirm(`¿Eliminar el tipo de trámite "${nombre}"? Esta acción no se puede deshacer.`)) return;

    this.catalogoService.deleteTipoTramite(id).subscribe({
      next: () => this.cargar(),
      error: (err) => {
        this.error.set(err?.error?.message || 'No se pudo eliminar el tipo de trámite.');
      }
    });
  }
}
