import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { ResumenNacional, SucursalResumen } from '../../core/models/dashboard.model';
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
  sucursales = signal<SucursalResumen[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  readonly estadoLabel: Record<string, string> = {
    EnOrden: 'En orden',
    PorVencer: 'Por vencer',
    ConRetraso: 'Con retraso',
    SinProyecto: 'Sin proyecto'
  };

  readonly accesos: AccesoRapido[] = [
    { titulo: 'Permisos y Trámites', descripcion: 'Consulta los permisos requeridos según el municipio y encuentra gestores verificados.', icono: '📄', route: '/permisos' },
    { titulo: 'Licencias y Renovaciones', descripcion: 'Controla fechas de vencimiento, recibe alertas y evita multas.', icono: '📅', route: '/licencias' },
    { titulo: 'Arrendadores', descripcion: 'Solicita y recibe comprobantes de predial, revisa pagos de agua y otros documentos.', icono: '🏢', route: '/arrendadores' },
    { titulo: 'Contratos', descripcion: 'Gestiona contratos de arrendamiento y recibe alertas de vencimiento.', icono: '📝', route: '/contratos' }
  ];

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
