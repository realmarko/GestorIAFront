import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { EstadoMapa } from '../../core/models/dashboard.model';
import { MX_STATE_PATHS, MX_VIEWBOX, MxStatePath } from './mx-states';

const CLAVE_A_ID_SVG: Record<string, string> = {
  AGU: 'agu',
  BCN: 'bcn',
  BCS: 'bcs',
  CAM: 'cam',
  CHP: 'chp',
  CHH: 'chh',
  COA: 'coa',
  COL: 'col',
  DUR: 'dur',
  GUA: 'gua',
  GRO: 'gro',
  HID: 'hid',
  JAL: 'jal',
  CDMX: 'cmx',
  MEX: 'mex',
  MIC: 'mic',
  MOR: 'mor',
  NAY: 'nay',
  NLE: 'nle',
  OAX: 'oax',
  PUE: 'pue',
  QUE: 'que',
  ROO: 'roo',
  SLP: 'slp',
  SIN: 'sin',
  SON: 'son',
  TAB: 'tab',
  TAM: 'tam',
  TLA: 'tla',
  VER: 'ver',
  YUC: 'yuc',
  ZAC: 'zac'
};

export interface EstadoMapaVisual extends MxStatePath {
  estado: EstadoMapa | null;
  clase: 'ok' | 'warn' | 'danger' | 'sin-datos';
}

@Component({
  selector: 'app-mapa',
  imports: [CommonModule, RouterLink],
  templateUrl: './mapa.component.html',
  styleUrl: './mapa.component.scss'
})
export class MapaComponent {
  private dashboardService = inject(DashboardService);

  readonly compacto = input(false);
  readonly viewBox = MX_VIEWBOX;

  estados = signal<EstadoMapa[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);
  seleccionado = signal<string | null>(null);

  estadosVisuales = computed<EstadoMapaVisual[]>(() => {
    const porIdSvg = new Map<string, EstadoMapa>();
    for (const e of this.estados()) {
      const idSvg = CLAVE_A_ID_SVG[e.clave?.toUpperCase()];
      if (idSvg) porIdSvg.set(idSvg, e);
    }

    return MX_STATE_PATHS.map((path) => {
      const estado = porIdSvg.get(path.id) ?? null;
      return { ...path, estado, clase: this.claseEstado(estado) };
    });
  });

  estadoActivo = computed<EstadoMapaVisual | null>(() => {
    const id = this.seleccionado();
    if (!id) return null;
    return this.estadosVisuales().find((e) => e.id === id) ?? null;
  });

  constructor() {
    this.dashboardService.getPorEstado().subscribe({
      next: (e) => {
        this.estados.set(e);
        this.cargando.set(false);
        this.seleccionarEstadoConMasSucursales(e);
      },
      error: () => {
        this.error.set('No se pudo cargar el resumen por estado.');
        this.cargando.set(false);
      }
    });
  }

  private seleccionarEstadoConMasSucursales(estados: EstadoMapa[]): void {
    if (!this.compacto() || estados.length === 0) return;
    const top = estados.reduce((max, e) => (e.sucursalesTotales > max.sucursalesTotales ? e : max));
    if (top.sucursalesTotales === 0) return;
    const idSvg = CLAVE_A_ID_SVG[top.clave?.toUpperCase()];
    if (idSvg) this.seleccionado.set(idSvg);
  }

  private claseEstado(e: EstadoMapa | null): 'ok' | 'warn' | 'danger' | 'sin-datos' {
    if (!e || e.sucursalesTotales === 0) return 'sin-datos';
    if (e.conRetraso > 0) return 'danger';
    if (e.porVencer > 0) return 'warn';
    return 'ok';
  }

  seleccionar(idSvg: string): void {
    this.seleccionado.set(this.seleccionado() === idSvg ? null : idSvg);
  }
}
