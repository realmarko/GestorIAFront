import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';
import { EstadoMapa, ResumenNacional } from '../../core/models/dashboard.model';

@Component({
  selector: 'app-reportes',
  imports: [CommonModule],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.scss'
})
export class ReportesComponent {
  private dashboardService = inject(DashboardService);

  resumen = signal<ResumenNacional | null>(null);
  estados = signal<EstadoMapa[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  constructor() {
    this.dashboardService.getResumen().subscribe({ next: (r) => this.resumen.set(r) });
    this.dashboardService.getPorEstado().subscribe({
      next: (e) => {
        this.estados.set(e);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el reporte.');
        this.cargando.set(false);
      }
    });
  }
}
