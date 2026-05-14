import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ActorType,
  CreateLogDto,
  LogLevel,
  LogStatus,
} from '../interfaces/create-log.interface';
import { AuthService } from '../../auth/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class LogsService {
  /**
   * Ajusta esta URL según cómo expongas el endpoint en tu gateway.
   * Ejemplo esperado: `${environment.API_URL}/logs`
   */
  private readonly privateLogsApiUrl = `${environment.API_URL}/logs`;
  private readonly publicLogsApiUrl = `${environment.API_URL}/logs/public`;

  /**
   * Nombre lógico del frontend para identificar desde dónde sale el log.
   */


  constructor(private readonly http: HttpClient, private readonly authService: AuthService) {}


   private getCurrentUserLogData(): Partial<CreateLogDto> {
    /**
     * Ajusta esto a tu implementación real.
     * La idea es sacar del authService el usuario autenticado actual.
     */
    const user = this.authService.user; // o como lo tengas tú

    if (!user) {
      return {
        actorType: ActorType.ANONYMOUS,
      };
    }

    return {
      actorType: user.role === 'ADMIN' ? ActorType.ADMIN : ActorType.USER,
      userId: user.id,
      userEmail: user.email,
      userRole: user.role,
    };
  }

  /**
   * Envía un log al gateway.
   * Rellena algunos valores por defecto para no repetirlos siempre.
   */
  createLog(payload: CreateLogDto): Observable<unknown> {

    
    const currentUserData = this.getCurrentUserLogData();
    const apiLogsUrl = currentUserData.actorType === 'ANONYMOUS' ? this.publicLogsApiUrl : this.privateLogsApiUrl;

    const emailExcluded = 'angelitorogo@hotmail.com';

    if (currentUserData.userEmail === emailExcluded) {
      return of(null);
    }


    const finalPayload: CreateLogDto = {
      ...payload,
      level: LogLevel.INFO,
      status: LogStatus.SUCCESS,
      appName: environment.APP_NAME,
      environment: environment.PRODUCTION ? 'production' : 'development',
      path: payload.path ?? window.location.pathname,
      origin: payload.origin ?? window.location.origin,
      userAgent: payload.userAgent ?? navigator.userAgent,
      ...currentUserData,
    };

    //console.log(finalPayload)

    return this.http.post(apiLogsUrl, finalPayload, {
      withCredentials: true,
    });
  }



  /**
   * Versión cómoda para no romper la UI si el log falla.
   * Muy útil para registrar eventos desde componentes sin ensuciar demasiado.
   */
  createLogSafe(payload: CreateLogDto): void {
    this.createLog(payload)
      .pipe(
        catchError((error) => {
          console.warn('No se pudo enviar el log al gateway', error);
          return of(null);
        }),
      )
      .subscribe();
  }

  /**
   * Helper específico para eventos simples de navegación/uso.
   */
  logEvent(
    eventName: string,
    service: string,
    options?: Partial<CreateLogDto>,
  ): void {
    this.createLogSafe({
      eventName,
      service,
      level: LogLevel.INFO,
      status: LogStatus.SUCCESS,
      actorType: ActorType.USER,
      ...options,
    });
  }

  /**
   * Helper específico para errores.
   */
  logError(
    eventName: string,
    service: string,
    error: unknown,
    options?: Partial<CreateLogDto>,
  ): void {
    const errorMessage =
      error instanceof Error ? error.message : 'Error desconocido';

    const errorStack = error instanceof Error ? error.stack : undefined;

    this.createLogSafe({
      eventName,
      service,
      level: LogLevel.ERROR,
      status: LogStatus.FAILURE,
      actorType: ActorType.USER,
      message: errorMessage,
      errorStack,
      ...options,
    });
  }
}