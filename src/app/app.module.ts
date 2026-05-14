import { NgModule, APP_INITIALIZER } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CsrfInterceptor } from './interceptors/csrf.interceptor';
import { registerLocaleData } from '@angular/common';

import { LOCALE_ID } from '@angular/core';
import localeEs from '@angular/common/locales/es';

import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { CookieBannerComponent } from './dashboard/components/otros/cookie-banner/cookie-banner.component';
import { AuthService } from './auth/services/auth.service';

registerLocaleData(localeEs, 'es-ES');

export function initializeAppFactory(authService: AuthService) {
  return () => authService.initAppSession();
}

@NgModule({
  declarations: [AppComponent, CookieBannerComponent],
  imports: [BrowserModule, AppRoutingModule, HttpClientModule],
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAppFactory,
      deps: [AuthService],
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CsrfInterceptor,
      multi: true,
    },
    {
      provide: LOCALE_ID,
      useValue: 'es-ES',
    },
    provideCharts(withDefaultRegisterables()),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}