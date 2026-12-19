import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { LookupService } from '../../core/services/lookup.service';
import { Permiso } from '../../core/models/catalogo.model';
import { GestorLookup, SucursalLookup, TipoTramiteLookup } from '../../core/models/lookup.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-permisos',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './permisos.component.html',
  styleUrl: './permisos.component.scss'
})
export class PermisosComponent {
  private catalogoService = inject(CatalogoService);
  private lookupService = inject(LookupService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  permisos = signal<Permiso[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);
  filtroEstado = signal<string>('');

  sucursales = signal<SucursalLookup[]>([]);
  tiposTramite = signal<TipoTramiteLookup[]>([]);
  gestores = signal<GestorLookup[]>([]);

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
    sucursalId: [0, [Validators.required, Validators.min(1)]],
    tipoTramiteId: [0, [Validators.required, Validators.min(1)]],
    numeroFolio: [''],
    fechaEmision: [''],
    fechaVencimiento: [''],
    estado: ['EnOrden' as 'EnOrden' | 'PorVencer' | 'ConRetraso' | 'SinProyecto', Validators.required],
    gestorId: [0]
  });

  constructor() {
    this.cargar();
    this.lookupService.getSucursales().subscribe({ next: (s) => this.sucursales.set(s) });
    this.lookupService.getTiposTramite().subscribe({ next: (t) => this.tiposTramite.set(t) });
    this.lookupService.getGestores().subscribe({ next: (g) => this.gestores.set(g) });
  }

  onFiltroChange(valor: string): void {
    this.filtroEstado.set(valor);
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogoService.getPermisos(this.filtroEstado() || undefined).subscribe({
      next: (p) => {
        this.permisos.set(p);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de permisos.');
        this.cargando.set(false);
      }
    });
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.form.reset({
      sucursalId: 0,
      tipoTramiteId: 0,
      numeroFolio: '',
      fechaEmision: '',
      fechaVencimiento: '',
      estado: 'EnOrden',
      gestorId: 0
    });
    this.formError.set(null);
    this.mostrarForm.set(true);
  }

  abrirEditar(p: Permiso): void {
    const sucursal = this.sucursales().find((s) => s.nombre === p.sucursal);
    const tipoTramite = this.tiposTramite().find((t) => t.nombre === p.tipoTramite);
    const gestor = this.gestores().find((g) => g.nombre === p.gestor);

    this.editandoId.set(p.id);
    this.form.reset({
      sucursalId: sucursal?.id ?? 0,
      tipoTramiteId: tipoTramite?.id ?? 0,
      numeroFolio: p.numeroFolio ?? '',
      fechaEmision: p.fechaEmision ?? '',
      fechaVencimiento: p.fechaVencimiento ?? '',
      estado: p.estado as 'EnOrden' | 'PorVencer' | 'ConRetraso' | 'SinProyecto',
      gestorId: gestor?.id ?? 0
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
      sucursalId: valor.sucursalId,
      tipoTramiteId: valor.tipoTramiteId,
      numeroFolio: valor.numeroFolio || null,
      fechaEmision: valor.fechaEmision || null,
      fechaVencimiento: valor.fechaVencimiento || null,
      estado: valor.estado,
      gestorId: valor.gestorId || null
    };

    this.guardando.set(true);
    this.formError.set(null);

    const id = this.editandoId();
    const obs = id ? this.catalogoService.updatePermiso(id, dto) : this.catalogoService.createPermiso(dto);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.formError.set('No se pudo guardar el permiso.');
      }
    });
  }

  eliminar(id: number, sucursal: string): void {
    if (!confirm(`¿Eliminar este permiso de "${sucursal}"? Esta acción no se puede deshacer.`)) return;

    this.catalogoService.deletePermiso(id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar el permiso.')
    });
  }
}
