import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';
import { ResumenNacional, SucursalResumen } from '../../core/models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private dashboardService = inject(DashboardService);

  resumen = signal<ResumenNacional | null>(null);
  sucursales = signal<SucursalResumen[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  readonly estadoLabel: Record<string, string> = {
    EnOrden: 'En orden',
    PorVencer: 'Por vencer',
    ConRetraso: 'Con retraso',
    SinProyecto: 'Sin proyecto'
  };

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos(): void {
    this.cargando.set(true);
    this.dashboardService.getResumen().subscribe({
      next: (r) => this.resumen.set(r),
      error: () => this.error.set('No se pudo cargar el resumen nacional.')
    });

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
}
