import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';

import { Router } from '@angular/router';
import { gsap } from 'gsap';

import { AuthService } from '../../../../auth/services/auth.service';
import { LogsService } from '../../../../shared/services/logs.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('navbarRoot', { static: true })
  navbarRoot!: ElementRef<HTMLElement>;

  @Input() isAuthenticated = false;
  @Input() userName: string | null = '';
  @Input() userImage: string | null = null;
  @Input() userRole: string | null = '';

  mobileMenuOpen = false;
  productsMenuOpen = false;
  resourcesMenuOpen = false;
  profileMenuOpen = false;
  mobileUserMenuOpen = false;

  isCompact = false;

  private navbarContext?: gsap.Context;

  constructor(
    public authService: AuthService,
    public router: Router,
    private readonly logsService: LogsService,
    private readonly zone: NgZone
  ) {}

  ngOnInit(): void {
    this.handleNavbarScrollState();
  }

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.navbarContext = gsap.context(() => {
        gsap.from('.nav-animate', {
          y: -18,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          delay: 0.08,
        });
      }, this.navbarRoot.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.navbarContext?.revert();
  }

  

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;

    if (this.mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    if (!this.mobileMenuOpen) {
      this.closeAllDropdowns();
    }
  }

  toggleProductsMenu(event: MouseEvent): void {
    event.stopPropagation();

    this.productsMenuOpen = !this.productsMenuOpen;
    this.resourcesMenuOpen = false;
    this.profileMenuOpen = false;
  }

  toggleResourcesMenu(event: MouseEvent): void {
    event.stopPropagation();

    this.resourcesMenuOpen = !this.resourcesMenuOpen;
    this.productsMenuOpen = false;
    this.profileMenuOpen = false;
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();

    this.profileMenuOpen = !this.profileMenuOpen;
    this.productsMenuOpen = false;
    this.resourcesMenuOpen = false;
  }

  toggleMobileUserMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.mobileUserMenuOpen = !this.mobileUserMenuOpen;
  }

  onLogin(): void {
    this.closeMobileMenu();
    this.router.navigate(['/auth/login']);
  }

  onRegister(): void {
    this.closeMobileMenu();
    this.router.navigate(['/auth/register']);
  }


  onLogout(): void {
    this.profileMenuOpen = false;
    this.closeMobileMenu();

    this.authService.logout().subscribe({
      next: () => {
        this.authService.setUser(null);
      },
      error: (error) => console.error('Error al cerrar sesión:', error),
    });
  }

  onFakeNav(item: string): void {
    this.closeMobileMenu();
    document.body.style.overflow = '';

    switch (item) {
      case 'perfil':
        if (this.authService.user) {
          this.router.navigate(['/dashboard/profile']);
        } else {
          this.router.navigate(['/auth/login']);
        }
        break;

      case 'inicio':
        this.router.navigate(['/dashboard/home']);
        break;

      case 'monitor':
        this.router.navigate(['/dashboard/monitor']);
        break;

      case 'camaras':
        this.router.navigate(['/dashboard/cameras']);
        break;

      case 'file-system':
        this.router.navigate(['/dashboard/file-system']);
        break;

      case 'contacto':
        this.router.navigate(['/dashboard/contact']);
        break;

      case 'portfolio':
        this.router.navigate(['/dashboard/portfolio']);
        break;

      case 'herramientas':
        this.router.navigate(['/dashboard/herramientas']);
        break;

      case 'tool-cameras':
        this.router.navigate(['/dashboard/herramientas/camaras']);
        break;

      case 'tool-filesystem':
        this.router.navigate(['/dashboard/herramientas/filesystem']);
        break;

      case 'tool-monitoring':
        this.router.navigate(['/dashboard/herramientas/monitorizacion']);
        break;

      case 'lddc':
        this.logsService.logEvent('frontend.navbar.lddc', 'https', {
          module: 'navbar',
          message: 'El usuario ha navegado a lddc',
          entityType: 'https',
          entityId: 'www.ladamadelcancho.com',
          metadata: {
            source: 'navbar.navigate.lddc',
          },
        });

        window.open('https://ladamadelcancho.com', '_blank');
        break;

      case 'sala2':
        this.logsService.logEvent('frontend.navbar.sala2', 'https', {
          module: 'navbar',
          message: 'El usuario ha navegado a sala2',
          entityType: 'https',
          entityId: 'www.sala2.argomez.com',
          metadata: {
            source: 'navbar.navigate.sala2',
          },
        });

        window.open('https://sala2.argomez.com', '_blank');
        break;

      case 'meteo-weather':
        this.logsService.logEvent('frontend.navbar.meteo-weather', 'https', {
          module: 'navbar',
          message: 'El usuario ha navegado a MeteoWeather',
          entityType: 'https',
          entityId: 'www.meteo-weather.argomez.com',
          metadata: {
            source: 'navbar.navigate.meteo-weather',
          },
        });

        window.open('https://meteo-weather.argomez.com', '_blank');
        break;

      case 'about-me':
        this.router.navigate(['/dashboard/about']);
        break;

      case 'ajustes':
        this.router.navigate(['/dashboard/settings']);
        break;

      case 'actividad':
        this.router.navigate(['/dashboard/activity']);
        break;

      case 'control-center':
        this.router.navigate(['/dashboard/control-center']);
        break;

      default:
        break;
    }
  }

  getUserInitial(): string {
    return this.userName?.trim()?.charAt(0)?.toUpperCase() || 'U';
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
    this.closeAllDropdowns();
  }

  closeAllDropdowns(): void {
    this.productsMenuOpen = false;
    this.resourcesMenuOpen = false;
    this.profileMenuOpen = false;
  }

  private handleNavbarScrollState(): void {
    const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    this.isCompact = currentScrollY > 40;
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.handleNavbarScrollState();
    if (window.innerWidth > 1145) {
      this.closeAllDropdowns();
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeAllDropdowns();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 900) {
      this.mobileMenuOpen = false;
    }

    this.handleNavbarScrollState();
  }
}