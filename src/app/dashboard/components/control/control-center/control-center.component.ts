import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  ControlCenterGeoCountryItem,
  ControlCenterGeoIpItem,
  ControlCenterOverviewResponse,
  ControlCenterRecentActivityItem,
  ControlCenterService,
  ControlCenterServiceItem,
  ControlCenterSummary,
} from '../../../services/control-center.service';

@Component({
  selector: 'app-control-center',
  templateUrl: './control-center.component.html',
  styleUrl: './control-center.component.css',
})
export class ControlCenterComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('pageRoot') pageRoot?: ElementRef<HTMLElement>;
  @ViewChild('heroBlock') heroBlock?: ElementRef<HTMLElement>;

  @ViewChildren('kpiCard') kpiCards?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('panelBlock') panelBlocks?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('serviceCard') serviceCards?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('recentItem') recentItems?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('rankingItem') rankingItems?: QueryList<ElementRef<HTMLElement>>;

  isLoading = false;
  errorMessage = '';

  summary: ControlCenterSummary | null = null;
  services: ControlCenterServiceItem[] = [];
  recentActivity: ControlCenterRecentActivityItem[] = [];
  topCountries: ControlCenterGeoCountryItem[] = [];
  topIps: ControlCenterGeoIpItem[] = [];
  alerts: any[] = [];

  private gsapContext?: gsap.Context;
  private viewReady = false;

  constructor(
    private readonly controlCenterService: ControlCenterService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadOverview();
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    const root = this.pageRoot?.nativeElement;

    if (!root) {
      return;
    }

    this.viewReady = true;

    this.gsapContext = gsap.context(() => {
      this.initHeroAnimation();
      this.initFloatingOrbs();
    }, root);

    this.queueDashboardAnimation();
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  loadOverview(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.controlCenterService.getOverview().subscribe({
      next: (response: ControlCenterOverviewResponse) => {
        this.summary = response.summary;
        this.recentActivity = response.recentActivity ?? [];
        this.topCountries = response.geo?.topCountries ?? [];
        this.topIps = response.geo?.topIps ?? [];
        this.alerts = response.alerts ?? [];

        this.loadServicesHealth();
      },
      error: (error) => {
        console.error('Error cargando Control Center:', error);
        this.errorMessage = 'No se pudo cargar el Control Center.';
        this.isLoading = false;
        this.queueDashboardAnimation();
      },
    });
  }

  loadServicesHealth(): void {
    this.controlCenterService.getHealth().subscribe({
      next: (services) => {
        this.services = (services ?? []).map((service) => ({
          ...service,
          lastCheckAt: service.lastCheckAt ?? service.checkedAt,
        }));

        if (this.summary) {
          const servicesOnline = this.services.filter(
            (service) => service.status === 'online',
          ).length;

          this.summary = {
            ...this.summary,
            servicesOnline,
            servicesTotal: this.services.length,
          };
        }

        this.isLoading = false;
        this.queueDashboardAnimation();
      },
      error: (error) => {
        console.error('Error cargando estado real de servicios:', error);

        this.services = [];

        if (this.summary) {
          this.summary = {
            ...this.summary,
            servicesOnline: 0,
            servicesTotal: 0,
          };
        }

        this.isLoading = false;
        this.queueDashboardAnimation();
      },
    });
  }

  goToLogs(): void {
    this.router.navigate(['/dashboard/activity']);
  }

  goToActivityMap(): void {
    this.router.navigate(['/dashboard/activity-map']);
  }

  goToMonitor(): void {
    this.router.navigate(['/dashboard/monitor']);
  }

  goToCameras(): void {
    this.router.navigate(['/dashboard/cameras']);
  }

  goToFilesystem(): void {
    this.router.navigate(['/dashboard/file-system']);
  }

  goToGhostMode(): void {
    this.router.navigate(['/dashboard/ghost-mode']);
  }

  formatDate(value?: string | null): string {
    if (!value) return '-';

    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  }

  getFlagUrl(countryCode?: string | null): string | null {
    if (!countryCode) return null;

    const normalized = countryCode.trim().toLowerCase();

    if (normalized === 'local') {
      return null;
    }

    if (!/^[a-z]{2}$/.test(normalized)) {
      return null;
    }

    return `https://flagcdn.com/24x18/${normalized}.png`;
  }

  getCountryDisplay(
    countryCode?: string | null,
    countryName?: string | null,
  ): string {
    if (countryCode === 'LOCAL') {
      return 'Red local';
    }

    return countryName || countryCode || '-';
  }

  getServiceStatusClass(status: string): string {
    if (status === 'online') return 'status-chip--online';
    if (status === 'degraded') return 'status-chip--degraded';
    return 'status-chip--offline';
  }

  getServiceLatencyLabel(latencyMs?: number | null): string {
    if (latencyMs === null || latencyMs === undefined) {
      return '-';
    }

    return `${latencyMs} ms`;
  }

  trackByService(_index: number, item: ControlCenterServiceItem): string {
    return item.name;
  }

  trackByRecent(_index: number, item: ControlCenterRecentActivityItem): string {
    return item.id;
  }

  trackByCountry(_index: number, item: ControlCenterGeoCountryItem): string {
    return item.countryCode;
  }

  trackByIp(_index: number, item: ControlCenterGeoIpItem): string {
    return item.ipAddress;
  }

  private initHeroAnimation(): void {
    const hero = this.heroBlock?.nativeElement;

    if (!hero) {
      return;
    }

    gsap.from(hero, {
      autoAlpha: 0,
      y: 40,
      scale: 0.985,
      duration: 0.9,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    });
  }

  private initFloatingOrbs(): void {
    const root = this.pageRoot?.nativeElement;

    if (!root) {
      return;
    }

    const orbs = root.querySelectorAll<HTMLElement>('.control-center-bg__orb');

    orbs.forEach((orb, index) => {
      gsap.to(orb, {
        x: index % 2 === 0 ? 34 : -34,
        y: index % 2 === 0 ? -22 : 22,
        scale: index === 1 ? 1.08 : 1.04,
        duration: 7 + index,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    });
  }

  private queueDashboardAnimation(): void {
    if (!this.viewReady) {
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.initDashboardAnimation();
      });
    });
  }

  private initDashboardAnimation(): void {
    const kpis = this.kpiCards?.map((item) => item.nativeElement) ?? [];
    const panels = this.panelBlocks?.map((item) => item.nativeElement) ?? [];
    const services = this.serviceCards?.map((item) => item.nativeElement) ?? [];
    const recent = this.recentItems?.map((item) => item.nativeElement) ?? [];
    const ranking = this.rankingItems?.map((item) => item.nativeElement) ?? [];

    if (!kpis.length && !panels.length) {
      return;
    }

    gsap.fromTo(
      kpis,
      {
        autoAlpha: 0,
        y: 34,
        scale: 0.96,
        filter: 'blur(10px)',
      },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.06,
        overwrite: true,
        clearProps: 'transform,opacity,visibility,filter',
      },
    );

    gsap.fromTo(
      panels,
      {
        autoAlpha: 0,
        y: 42,
        scale: 0.975,
        filter: 'blur(12px)',
      },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.75,
        delay: 0.1,
        ease: 'power3.out',
        stagger: 0.08,
        overwrite: true,
        clearProps: 'transform,opacity,visibility,filter',
      },
    );

    gsap.fromTo(
      services,
      {
        autoAlpha: 0,
        y: 18,
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        delay: 0.2,
        ease: 'power2.out',
        stagger: 0.04,
        overwrite: true,
        clearProps: 'transform,opacity,visibility',
      },
    );

    gsap.fromTo(
      [...recent, ...ranking],
      {
        autoAlpha: 0,
        x: 18,
      },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.45,
        delay: 0.25,
        ease: 'power2.out',
        stagger: 0.025,
        overwrite: true,
        clearProps: 'transform,opacity,visibility',
      },
    );
  }
}