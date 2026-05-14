import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ThemeMode = 'dark' | 'light' | 'auto';

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnDestroy {
  private readonly storageKey = 'theme-mode';
  private readonly mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  private readonly modeSubject = new BehaviorSubject<ThemeMode>('dark');
  readonly mode$ = this.modeSubject.asObservable();

  constructor() {
    this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);
  }

  initTheme(): void {
    const mode = this.getStoredMode();
    this.modeSubject.next(mode);
    this.applyTheme(mode);
  }

  getCurrentMode(): ThemeMode {
    return this.modeSubject.value;
  }

  setMode(mode: ThemeMode): void {
    localStorage.setItem(this.storageKey, mode);
    this.modeSubject.next(mode);
    this.applyTheme(mode);
  }

  cycleMode(): ThemeMode {
    const current = this.getCurrentMode();

    const nextMode: Record<ThemeMode, ThemeMode> = {
      dark: 'light',
      light: 'auto',
      auto: 'dark',
    };

    const next = nextMode[current];
    this.setMode(next);
    return next;
  }

  getThemeIcon(mode: ThemeMode = this.getCurrentMode()): string {
    switch (mode) {
      case 'dark':
        return '🌙';
      case 'light':
        return '☀️';
      case 'auto':
        return '🌗';
      default:
        return '🌙';
    }
  }

  getThemeLabel(mode: ThemeMode = this.getCurrentMode()): string {
    switch (mode) {
      case 'dark':
        return 'Modo oscuro';
      case 'light':
        return 'Modo claro';
      case 'auto':
        return 'Modo automático';
      default:
        return 'Cambiar modo visual';
    }
  }

  private getStoredMode(): ThemeMode {
    const saved = localStorage.getItem(this.storageKey) as ThemeMode | null;

    if (saved === 'dark' || saved === 'light' || saved === 'auto') {
      return saved;
    }

    localStorage.setItem(this.storageKey, 'dark');
    return 'dark';
  }

  private applyTheme(mode: ThemeMode): void {
    const root = document.documentElement;

    root.classList.remove('dark-theme', 'light-theme');

    if (mode === 'dark') {
      root.classList.add('dark-theme');
      return;
    }

    if (mode === 'light') {
      root.classList.add('light-theme');
      return;
    }

    root.classList.add(this.mediaQuery.matches ? 'dark-theme' : 'light-theme');
  }

  private handleSystemThemeChange = (): void => {
    if (this.getCurrentMode() === 'auto') {
      this.applyTheme('auto');
    }
  };

  ngOnDestroy(): void {
    this.mediaQuery.removeEventListener('change', this.handleSystemThemeChange);
  }
}