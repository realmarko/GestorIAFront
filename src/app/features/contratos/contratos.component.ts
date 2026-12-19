import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { LookupService } from '../../core/services/lookup.service';
import { ContratoItem } from '../../core/models/catalogo.model';
import { ArrendadorLookup, SucursalLookup } from '../../core/models/lookup.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-contratos',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contratos.component.html',
  styleUrl: './contratos.component.scss'
})
export class ContratosComponent {
  private catalogoService = inject(CatalogoService);
  private lookupService = inject(LookupService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  contratos = signal<ContratoItem[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  sucursales = signal<SucursalLookup[]>([]);
  arrendadores = signal<ArrendadorLookup[]>([]);

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  formError = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    sucursalId: [0, [Validators.required, Validators.min(1)]],
    arrendadorId: [0, [Validators.required, Validators.min(1)]],
    rentaMensual: [0, [Validators.required, Validators.min(0)]],
    fechaInicio: ['', Validators.required],
    fechaFin: ['', Validators.required],
    predialAlCorriente: [false],
    aguaAlCorriente: [false]
  });

  constructor() {
    this.cargar();
    this.lookupService.getSucursales().subscribe({ next: (s) => this.sucursales.set(s) });
    this.lookupService.getArrendadores().subscribe({ next: (a) => this.arrendadores.set(a) });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogoService.getContratos().subscribe({
      next: (c) => {
        this.contratos.set(c);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de contratos.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({
      sucursalId: 0,
      arrendadorId: 0,
      rentaMensual: 0,
      fechaInicio: '',
      fechaFin: '',
      predialAlCorriente: false,
      aguaAlCorriente: false
    });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(c: ContratoItem): void {
    const sucursal = this.sucursales().find((s) => s.nombre === c.sucursal);
    const arrendador = this.arrendadores().find((a) => a.nombre === c.arrendador);

    this.editandoId.set(c.id);
    this.form.reset({
      sucursalId: sucursal?.id ?? 0,
      arrendadorId: arrendador?.id ?? 0,
      rentaMensual: c.rentaMensual,
      fechaInicio: c.fechaInicio,
      fechaFin: c.fechaFin,
      predialAlCorriente: c.predialAlCorriente,
      aguaAlCorriente: c.aguaAlCorriente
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

    const dto = this.form.getRawValue();

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.catalogoService.updateContrato(id, dto) : this.catalogoService.createContrato(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar el contrato.');
      }
    });
  }

  eliminar(id: number, sucursal: string): void {
    if (!confirm(`¿Eliminar el contrato de "${sucursal}"? Esta acción no se puede deshacer.`)) return;

    this.catalogoService.deleteContrato(id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar el contrato.')
    });
  }
}
