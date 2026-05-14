import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  of,
  tap,
  firstValueFrom,
  catchError,
} from 'rxjs';
import {
  UpdateUserPayload,
  UpdateUserResponse,
} from '../interfaces/update-user.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  apiUrl = environment.API_URL;
  private loggedIn = false;
  private authInitialized = false;
  csrfToken: string = '';

  private usuario: any = null;

  private _user$ = new BehaviorSubject<any>(null);
  user$ = this._user$.asObservable();

  private redirectUrl: string | null = null;

  constructor(private http: HttpClient, private router: Router) {}

  // =========================================================
  // Inicialización global de sesión al arrancar la app
  // =========================================================
  async initAppSession(): Promise<void> {
    try {
      await Promise.all([
        this.initializeCsrfToken(),
        this.initializeAuthState(),
      ]);
    } finally {
      this.authInitialized = true;
    }
  }

  async initializeCsrfToken(): Promise<void> {
    try {
      const response = await firstValueFrom(this.getCsrfToken());
      this.csrfToken = response.csrfToken;
    } catch (error) {
      console.error('Error al obtener el CSRF Token:', error);
      this.csrfToken = '';
    }
  }

  async initializeAuthState(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.getUserInfo().pipe(
          catchError(() => {
            return of(null);
          })
        )
      );

      if (response?.user) {
        this.setUser(response.user);
      } else {
        this.setUser(null);
      }
    } catch {
      this.setUser(null);
    }
  }

  isAuthInitialized(): boolean {
    return this.authInitialized;
  }

  // =========================================================
  // CSRF
  // =========================================================
  getCsrfToken(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/csrf-token`, {
      withCredentials: true,
    });
  }

  setCsrfToken(token: string): void {
    this.csrfToken = token;
  }

  getStoredCsrfToken(): string | null {
    return this.csrfToken;
  }

  // =========================================================
  // Login / Register / Logout
  // =========================================================
  login(email: string, password: string): Observable<any> {
    return this.http
      .post<any>(
        `${this.apiUrl}/auth/login`,
        { email, password },
        { withCredentials: true }
      )
      .pipe(
        tap(() => {
          // aquí no seteamos user directamente porque normalmente
          // después haces verify o recibes el user desde backend
        })
      );
  }

  register(fullname: string, email: string, password: string): Observable<any> {
    return this.http
      .post<any>(
        `${this.apiUrl}/auth/register`,
        { fullname, email, password },
        { withCredentials: true }
      )
      .pipe(
        tap(() => {
          // sin cambios
        })
      );
  }

  logout(): Observable<{ message: string }> {
    return this.http
      .post<{ message: string }>(
        `${this.apiUrl}/auth/logout`,
        {},
        { withCredentials: true }
      )
      .pipe(
        tap(() => {
          this.loggedIn = false;
          this.usuario = null;
          this._user$.next(null);
        })
      );
  }

  // =========================================================
  // Verify / user
  // =========================================================
  getUserInfo(userId?: string): Observable<any> {
    const url = userId
      ? `${this.apiUrl}/auth/user/${userId}`
      : `${this.apiUrl}/auth/verify`;

    return this.http.get<any>(url, {
      withCredentials: true,
    });
  }

  setUser(user: any): void {
    this.usuario = user;
    this.loggedIn = !!user;
    this._user$.next(user);
  }

  get user(): any {
    return this.usuario;
  }

  isLoggedIn(): boolean {
    return this.loggedIn;
  }

  comprobarUser(): void {
    this.getUserInfo().subscribe({
      next: (response) => {
        this.setUser(response.user);
      },
      error: () => this.setUser(null),
    });
  }

  updateUser(payload: UpdateUserPayload): Observable<any> {
    return this.http
      .put<any>(`${this.apiUrl}/auth/update`, payload, {
        withCredentials: true,
      })
      .pipe(
        tap((resp) => {
          this.setUser(resp);
        })
      );
  }

  // =========================================================
  // Eliminar cuenta
  // =========================================================
  deleteAccount(): Observable<any> {
    return this.http
      .delete<any>(`${this.apiUrl}/auth/me`, {
        withCredentials: true,
      })
      .pipe(
        tap(() => {
          this.loggedIn = false;
          this.usuario = null;
          this._user$.next(null);
        })
      );
  }

  getUserById(userId?: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/auth/user/${userId}`);
  }

  // =========================================================
  // Redirect URL
  // =========================================================
  setRedirectUrl(url: string): void {
    this.redirectUrl = url;
  }

  deleteRedirectUrl(): void {
    this.redirectUrl = null;
  }

  consumeRedirectUrl(): string | null {
    const url = this.redirectUrl;
    this.redirectUrl = null;
    return url;
  }
}