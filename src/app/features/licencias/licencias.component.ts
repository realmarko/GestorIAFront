import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CatalogoService } from '../../core/services/catalogo.service';
import { Permiso } from '../../core/models/catalogo.model';

@Component({
  selector: 'app-licencias',
  imports: [CommonModule],
  templateUrl: './licencias.component.html',
  styleUrl: './licencias.component.scss'
})
export class LicenciasComponent {
  private catalogoService = inject(CatalogoService);

  permisos = signal<Permiso[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  readonly estadoLabel: Record<string, string> = {
    EnOrden: 'En orden',
    PorVencer: 'Por vencer',
    ConRetraso: 'Con retraso',
    SinProyecto: 'Sin proyecto'
  };

  proximasRenovaciones = computed(() =>
    this.permisos().filter((p) => p.estado === 'PorVencer' || p.estado === 'ConRetraso')
  );

  constructor() {
    this.catalogoService.getPermisos().subscribe({
      next: (p) => {
        this.permisos.set(p);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de licencias.');
        this.cargando.set(false);
      }
    });
  }
}
