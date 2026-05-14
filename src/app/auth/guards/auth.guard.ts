import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LogsService } from '../../shared/services/logs.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(
    private _authService: AuthService,
    private router: Router,
    private logsService: LogsService
  ) {}

  canActivate(
    _route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    const isLogged = this._authService.isLoggedIn();

    //console.log('AuthGuard definitivo:', isLogged);

    if (isLogged) {
      return true;
    }

    this._authService.setRedirectUrl(state.url);

    const destination = state.url.split('/').pop();

    if (destination !== 'activity') {
      this.logsService.logEvent(`herramientas.${destination}`, 'tools', {
        module: 'dashboard',
        message: `Alguien sin registrar intento navegar a ${destination}`,
        entityType: 'tools',
        entityId: `herramientas.${destination}`,
        metadata: {
          source: `dashboard.herramientas.${destination}`,
        },
      });
    }

    return this.router.createUrlTree(['/auth/login']);
  }
}