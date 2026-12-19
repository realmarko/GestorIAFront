import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MapaComponent } from './features/mapa/mapa.component';
import { SucursalesComponent } from './features/sucursales/sucursales.component';
import { PermisosComponent } from './features/permisos/permisos.component';
import { LicenciasComponent } from './features/licencias/licencias.component';
import { ArrendadoresComponent } from './features/arrendadores/arrendadores.component';
import { ContratosComponent } from './features/contratos/contratos.component';
import { GestoresComponent } from './features/gestores/gestores.component';
import { ReportesComponent } from './features/reportes/reportes.component';
import { ConfiguracionComponent } from './features/configuracion/configuracion.component';
import { LoginComponent } from './features/login/login.component';
import { UsuariosComponent } from './features/usuarios/usuarios.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', component: DashboardComponent },
      { path: 'mapa', component: MapaComponent },
      { path: 'sucursales', component: SucursalesComponent },
      { path: 'permisos', component: PermisosComponent },
      { path: 'licencias', component: LicenciasComponent },
      { path: 'arrendadores', component: ArrendadoresComponent },
      { path: 'contratos', component: ContratosComponent },
      { path: 'gestores', component: GestoresComponent },
      { path: 'reportes', component: ReportesComponent },
      { path: 'configuracion', component: ConfiguracionComponent },
      { path: 'usuarios', component: UsuariosComponent, canActivate: [adminGuard] }
    ]
  }
];
