import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, NavigationStart, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  authService = inject(AuthService);
  menuAbierto = signal(false);

  constructor() {
    inject(Router).events.subscribe(e => {
      if (e instanceof NavigationStart) this.menuAbierto.set(false);
    });
  }

  toggleMenu(): void {
    this.menuAbierto.update(v => !v);
  }

  navItems: NavItem[] = [
    { label: 'Inicio', icon: '🏠', route: '/inicio' },
    { label: 'Mapa de México', icon: '📍', route: '/mapa' },
    { label: 'Sucursales', icon: '📍', route: '/sucursales' },
    { label: 'Permisos y Trámites', icon: '📄', route: '/permisos' },
    { label: 'Licencias y Renovaciones', icon: '📄', route: '/licencias' },
    { label: 'Arrendadores', icon: '🏢', route: '/arrendadores' },
    { label: 'Contratos', icon: '📄', route: '/contratos' },
    { label: 'Gestores', icon: '👤', route: '/gestores' },
    { label: 'Reportes', icon: '📊', route: '/reportes' },
    { label: 'Configuración', icon: '⚙️', route: '/configuracion' }
  ];

  get navItemsVisibles(): NavItem[] {
    if (!this.authService.esAdmin()) return this.navItems;
    return [...this.navItems, { label: 'Usuarios', icon: '🔐', route: '/usuarios' }];
  }

  logout(): void {
    this.authService.logout();
  }
}
