import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { AuthService } from '../services/auth.service';
import { LogsService } from '../../shared/services/logs.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
    private logsService: LogsService
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    const expectedRoles = route.data['roles'] as string[] | undefined;
    const user = this.authService.user;

    // Seguridad extra: si por cualquier motivo no vienen roles en la ruta,
    // no dejamos pasar.
    if (!expectedRoles || expectedRoles.length === 0) {
      return this.router.createUrlTree(['/dashboard/home']);
    }

    // Si no hay usuario, dejamos que vaya al login.
    // En teoría AuthGuard ya habrá filtrado esto antes.
    if (!user) {
      this.authService.setRedirectUrl(state.url);
      return this.router.createUrlTree(['/auth/login']);
    }

    const destination = state.url.split('/').pop();

    this.logsService.logEvent(`forbidden.${destination}`, 'security', {
      module: 'dashboard',
      message: `Usuario ${user.email || user.username} intentó acceder sin permisos`,
      entityType: 'security',
      entityId: destination,
      metadata: {
        requiredRoles: expectedRoles,
        userRole: user.role,
        path: state.url,
      },
    });

    if (expectedRoles.includes(user.role)) {
      //console.log(user.role)
      //console.log(expectedRoles)
      return true;
    }

    

    return this.router.createUrlTree(['/dashboard/home']);
  }
}