import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { LookupService } from '../../core/services/lookup.service';
import { AuthService } from '../../core/services/auth.service';
import { SucursalResumen } from '../../core/models/dashboard.model';
import { MunicipioLookup } from '../../core/models/lookup.model';

@Component({
  selector: 'app-sucursales',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sucursales.component.html',
  styleUrl: './sucursales.component.scss'
})
export class SucursalesComponent {
  private dashboardService = inject(DashboardService);
  private lookupService = inject(LookupService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  sucursales = signal<SucursalResumen[]>([]);
  municipios = signal<MunicipioLookup[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  readonly estadoLabel: Record<string, string> = {
    EnOrden: 'En orden',
    PorVencer: 'Por vencer',
    ConRetraso: 'Con retraso',
    SinProyecto: 'Sin proyecto'
  };

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    direccion: [''],
    municipioId: [0, [Validators.required, Validators.min(1)]]
  });

  constructor() {
    this.cargar();
    this.lookupService.getMunicipios().subscribe({ next: (m) => this.municipios.set(m) });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.dashboardService.getSucursales().subscribe({
      next: (s) => {
        this.sucursales.set(s);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de sucursales.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', direccion: '', municipioId: 0 });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(id: number): void {
    const sucursal = this.sucursales().find((s) => s.id === id);
    if (!sucursal) return;

    this.editandoId.set(id);
    this.form.reset({
      nombre: sucursal.nombre,
      direccion: sucursal.direccion ?? '',
      municipioId: sucursal.municipioId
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
    const dto = { nombre: valor.nombre, direccion: valor.direccion || null, municipioId: valor.municipioId };

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.dashboardService.updateSucursal(id, dto) : this.dashboardService.createSucursal(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar la sucursal.');
      }
    });
  }

  eliminar(id: number, nombre: string): void {
    if (!confirm(`¿Eliminar la sucursal "${nombre}"? Esta acción no se puede deshacer.`)) return;

    this.dashboardService.deleteSucursal(id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar la sucursal.')
    });
  }
}
