import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { ResumenNacional } from '../../core/models/dashboard.model';
import { MapaComponent } from '../mapa/mapa.component';

interface AccesoRapido {
  titulo: string;
  descripcion: string;
  icono: string;
  route: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, MapaComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private dashboardService = inject(DashboardService);

  resumen = signal<ResumenNacional | null>(null);
  error = signal<string | null>(null);

  readonly accesos: AccesoRapido[] = [
    { titulo: 'Permisos y Trámites', descripcion: 'Consulta los permisos requeridos según el municipio y encuentra gestores verificados.', icono: '📄', route: '/permisos' },
    { titulo: 'Licencias y Renovaciones', descripcion: 'Controla fechas de vencimiento, recibe alertas y evita multas.', icono: '📅', route: '/licencias' },
    { titulo: 'Arrendadores', descripcion: 'Solicita y recibe comprobantes de predial, revisa pagos de agua y otros documentos.', icono: '🏢', route: '/arrendadores' },
    { titulo: 'Contratos', descripcion: 'Gestiona contratos de arrendamiento y recibe alertas de vencimiento.', icono: '📝', route: '/contratos' }
  ];

  constructor() {
    this.dashboardService.getResumen().subscribe({
      next: (r) => this.resumen.set(r),
      error: () => this.error.set('No se pudo cargar el resumen nacional.')
    });
  }
}
