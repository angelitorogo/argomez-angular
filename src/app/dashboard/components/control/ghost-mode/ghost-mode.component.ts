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
  ControlCenterService,
  GhostModeCountryItem,
  GhostModeDetection,
  GhostModeIpItem,
  GhostModeResponse,
  GhostModeSummary,
} from '../../../services/control-center.service';

@Component({
  selector: 'app-ghost-mode',
  templateUrl: './ghost-mode.component.html',
  styleUrl: './ghost-mode.component.css',
})
export class GhostModeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('pageRoot') pageRoot?: ElementRef<HTMLElement>;
  @ViewChild('heroBlock') heroBlock?: ElementRef<HTMLElement>;

  @ViewChildren('kpiCard') kpiCards?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('panelBlock') panelBlocks?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('detectionItem') detectionItems?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('rankingItem') rankingItems?: QueryList<ElementRef<HTMLElement>>;

  isLoading = false;
  errorMessage = '';

  summary: GhostModeSummary | null = null;
  detections: GhostModeDetection[] = [];
  topSuspiciousIps: GhostModeIpItem[] = [];
  topSuspiciousCountries: GhostModeCountryItem[] = [];

  selectedRange: 'today' | '7d' | '30d' = 'today';

  private gsapContext?: gsap.Context;
  private viewReady = false;

  constructor(
    private readonly controlCenterService: ControlCenterService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadGhostMode();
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

  loadGhostMode(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.controlCenterService
      .getGhostMode(this.selectedRange)
      .subscribe({
        next: (response: GhostModeResponse) => {
          this.summary = response.summary;
          this.detections = response.detections ?? [];
          this.topSuspiciousIps = response.topSuspiciousIps ?? [];
          this.topSuspiciousCountries =
            response.topSuspiciousCountries ?? [];

          this.isLoading = false;
          this.queueDashboardAnimation();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'No se pudo cargar Ghost Mode.';
          this.isLoading = false;
          this.queueDashboardAnimation();
        },
      });
  }

  changeRange(range: 'today' | '7d' | '30d'): void {
    if (this.selectedRange === range) return;

    this.selectedRange = range;
    this.loadGhostMode();
  }

  goToControlCenter(): void {
    this.router.navigate(['/dashboard/control-center']);
  }

  goToLogs(): void {
    this.router.navigate(['/dashboard/activity']);
  }

  goToActivityMap(): void {
    this.router.navigate(['/dashboard/activity-map']);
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

  getSeverityClass(severity: string): string {
    if (severity === 'CRITICAL') return 'severity-chip--critical';
    if (severity === 'HIGH') return 'severity-chip--high';
    if (severity === 'MEDIUM') return 'severity-chip--medium';
    return 'severity-chip--low';
  }

  getDetectionTypeLabel(type: string): string {
    switch (type) {
      case 'BRUTE_FORCE_IP':
        return 'Brute force';
      case 'SUSPICIOUS_USER_AGENT':
        return 'User-Agent sospechoso';
      case 'SENSITIVE_ROUTE_SCAN':
        return 'Ruta sensible';
      default:
        return type;
    }
  }

  getMetadataPath(detection: GhostModeDetection): string | null {
    const path = detection.metadata?.['path'];
    return typeof path === 'string' ? path : null;
  }

  getMetadataUserAgent(detection: GhostModeDetection): string | null {
    const userAgent = detection.metadata?.['userAgent'];
    return typeof userAgent === 'string' ? userAgent : null;
  }

  trackByDetection(_index: number, item: GhostModeDetection): string {
    return `${item.type}-${item.ipAddress ?? 'no-ip'}-${item.lastSeenAt ?? 'no-date'}-${item.count}`;
  }

  trackByIp(_index: number, item: GhostModeIpItem): string {
    return item.ipAddress;
  }

  trackByCountry(_index: number, item: GhostModeCountryItem): string {
    return `${item.countryCode ?? 'UNKNOWN'}-${item.countryName ?? 'UNKNOWN'}`;
  }

  openRelatedLogs(item: GhostModeDetection): void {
    const queryParams: any = {};

    if (item.ipAddress) {
      queryParams.ipAddress = item.ipAddress;
    }

    switch (item.type) {
      case 'BRUTE_FORCE_IP':
        queryParams.eventName = 'auth.login.failed';
        break;

      case 'SENSITIVE_ROUTE_SCAN':
        if (item.metadata?.['path']) {
          queryParams.path = item.metadata['path'];
        }
        break;

      case 'SUSPICIOUS_USER_AGENT':
        if (item.metadata?.['userAgent']) {
          queryParams.search = item.metadata['userAgent'];
        }
        break;
    }

    this.router.navigate(
      ['/dashboard/activity'],
      { queryParams }
    );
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

    const orbs = root.querySelectorAll<HTMLElement>('.ghost-mode-bg__orb');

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
    const detections = this.detectionItems?.map((item) => item.nativeElement) ?? [];
    const ranking = this.rankingItems?.map((item) => item.nativeElement) ?? [];

    if (kpis.length > 0) {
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
    }

    if (panels.length > 0) {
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
    }

    if (detections.length > 0) {
      gsap.fromTo(
        detections,
        {
          autoAlpha: 0,
          x: -18,
        },
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.48,
          delay: 0.2,
          ease: 'power2.out',
          stagger: 0.035,
          overwrite: true,
          clearProps: 'transform,opacity,visibility',
        },
      );
    }

    if (ranking.length > 0) {
      gsap.fromTo(
        ranking,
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
          stagger: 0.035,
          overwrite: true,
          clearProps: 'transform,opacity,visibility',
        },
      );
    }
  }
}