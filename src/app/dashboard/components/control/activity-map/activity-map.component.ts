import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';

import * as L from 'leaflet';
import { Router } from '@angular/router';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

import { ActivityService } from '../../../services/activity.service';

interface ActivityMapItem {
  countryCode: string;
  countryName: string;
  count: number;
  latitude: number;
  longitude: number;
}

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-activity-map',
  templateUrl: './activity-map.component.html',
  styleUrl: './activity-map.component.css',
})
export class ActivityMapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('activityMapPage', { static: false })
  activityMapPage?: ElementRef<HTMLElement>;

  @ViewChild('activityHero', { static: false })
  activityHero?: ElementRef<HTMLElement>;

  @ViewChild('activityStats', { static: false })
  activityStats?: ElementRef<HTMLElement>;

  @ViewChild('activityContent', { static: false })
  activityContent?: ElementRef<HTMLElement>;

  @ViewChildren('activityStat')
  activityStatCards?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('countryRank')
  countryRanks?: QueryList<ElementRef<HTMLElement>>;

  private map: L.Map | null = null;
  private markersLayer: L.LayerGroup | null = null;

  private satelliteLayer!: L.TileLayer;
  private normalLayer!: L.TileLayer;

  private gsapContext?: gsap.Context;

  isLoading = false;
  errorMessage = '';

  mapData: ActivityMapItem[] = [];

  totalVisits = 0;
  totalCountries = 0;
  topCountry: ActivityMapItem | null = null;

  activeMapStyle: 'normal' | 'satellite' = 'normal';

  constructor(
    private readonly activityService: ActivityService,
    private readonly router: Router,
    private readonly ngZone: NgZone,
  ) {}

  ngOnInit(): void {
    this.loadMapData();
  }

  ngAfterViewInit(): void {
    this.initMap();

    requestAnimationFrame(() => {
      this.initAnimations();
      this.map?.invalidateSize();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();

    this.markersLayer?.clearLayers();
    this.map?.remove();

    this.markersLayer = null;
    this.map = null;
  }

  goBack(): void {
    this.router.navigate(['/dashboard/activity']);
  }

  setMapStyle(style: 'normal' | 'satellite'): void {
    if (!this.map || this.activeMapStyle === style) return;

    if (style === 'normal') {
      this.map.removeLayer(this.satelliteLayer);
      this.normalLayer.addTo(this.map);
    } else {
      this.map.removeLayer(this.normalLayer);
      this.satelliteLayer.addTo(this.map);
    }

    this.activeMapStyle = style;
  }

  loadMapData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.activityService.getActivityMap().subscribe({
      next: (data) => {
        this.mapData = (data ?? []).filter(
          (item) =>
            typeof item.latitude === 'number' &&
            typeof item.longitude === 'number',
        );

        this.totalVisits = this.mapData.reduce(
          (acc, item) => acc + item.count,
          0,
        );

        this.totalCountries = this.mapData.length;

        this.topCountry = this.mapData.length
          ? [...this.mapData].sort((a, b) => b.count - a.count)[0]
          : null;

        if (this.map) {
          this.renderMarkers();

          setTimeout(() => {
            this.map?.invalidateSize();
          }, 0);
        }

        this.isLoading = false;

        setTimeout(() => {
          this.animateCountryRanks();
        }, 80);
      },
      error: (error) => {
        console.error('Error cargando mapa de actividad:', error);
        this.errorMessage = 'No se pudieron cargar los datos del mapa.';
        this.isLoading = false;
      },
    });
  }

  focusCountry(item: ActivityMapItem): void {
    if (!this.map) return;

    this.map.setView([item.latitude, item.longitude], 5, {
      animate: true,
    });
  }

  getFlagUrl(countryCode?: string | null): string | null {
    if (!countryCode) return null;

    const normalized = countryCode.trim().toLowerCase();

    if (normalized === 'local') return null;
    if (!/^[a-z]{2}$/.test(normalized)) return null;

    return `https://flagcdn.com/24x18/${normalized}.png`;
  }

  private initMap(): void {
    this.map = L.map('activity-map', {
      zoomControl: true,
      worldCopyJump: true,
    }).setView([20, 0], 2);

    this.normalLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19,
      },
    );

    this.satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: '&copy; Esri & contributors',
        maxZoom: 19,
      },
    );

    this.normalLayer.addTo(this.map);
    this.activeMapStyle = 'normal';

    this.markersLayer = L.layerGroup().addTo(this.map);

    if (this.mapData.length) {
      this.renderMarkers();
    }

    setTimeout(() => {
      this.map?.invalidateSize();
    }, 0);
  }

  private renderMarkers(): void {
    if (!this.map || !this.markersLayer) return;

    this.markersLayer.clearLayers();

    const bounds: L.LatLngExpression[] = [];

    this.mapData.forEach((item) => {
      const marker = L.marker([item.latitude, item.longitude], {
        icon: this.buildMarkerIcon(item.count),
      });

      marker.bindPopup(this.buildPopupHtml(item), {
        className: 'activity-map-popup',
        offset: [0, -10],
      });

      marker.addTo(this.markersLayer!);
      bounds.push([item.latitude, item.longitude]);
    });

    if (bounds.length === 1) {
      this.map.setView(bounds[0] as L.LatLngExpression, 4);
      return;
    }

    if (bounds.length > 1) {
      this.map.fitBounds(bounds as L.LatLngBoundsExpression, {
        padding: [30, 30],
      });
    }
  }

  private buildMarkerIcon(count: number): L.DivIcon {
    const sizeClass =
      count >= 50 ? 'marker--xl' : count >= 20 ? 'marker--lg' : 'marker--md';

    return L.divIcon({
      className: 'activity-map-marker-wrapper',
      html: `
        <div class="activity-map-marker ${sizeClass}">
          <span>${count}</span>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -14],
    });
  }

  private buildPopupHtml(item: ActivityMapItem): string {
    const flagUrl = this.getFlagUrl(item.countryCode);

    const flagHtml = flagUrl
      ? `<img class="popup-flag" src="${flagUrl}" alt="${item.countryCode}" />`
      : `<span class="popup-flag-local">🏠</span>`;

    return `
      <div class="activity-popup">
        <div class="activity-popup__header">
          ${flagHtml}
          <strong>${item.countryName}</strong>
        </div>
        <div class="activity-popup__body">
          <div><span>Código:</span> <strong>${item.countryCode}</strong></div>
          <div><span>Visitas:</span> <strong>${item.count}</strong></div>
        </div>
      </div>
    `;
  }

  private initAnimations(): void {
    const root = this.activityMapPage?.nativeElement;

    if (!root) return;

    this.ngZone.runOutsideAngular(() => {
      this.gsapContext = gsap.context(() => {
        this.animateHero();
        this.animateContent();
      }, root);
    });
  }

  private animateHero(): void {
    const hero = this.activityHero?.nativeElement;
    const statCards = this.activityStatCards?.map((item) => item.nativeElement) ?? [];

    if (!hero) return;

    const items = hero.querySelectorAll(
      '.activity-map-kicker, .activity-map-title, .activity-map-subtitle, .activity-map-actions',
    );

    const timeline = gsap.timeline({
      defaults: {
        ease: 'power4.out',
        duration: 1,
      },
    });

    timeline.from(items, {
      opacity: 0,
      y: 42,
      filter: 'blur(12px)',
      stagger: 0.09,
    });

    if (statCards.length) {
      timeline.from(
        statCards,
        {
          opacity: 0,
          y: 54,
          scale: 0.94,
          filter: 'blur(10px)',
          stagger: 0.12,
          ease: 'back.out(1.45)',
        },
        '-=0.55',
      );
    }
  }

  private animateContent(): void {
    const content = this.activityContent?.nativeElement;

    if (!content) return;

    const panel = content.querySelector('.activity-map-panel');
    const sidebar = content.querySelector('.activity-map-sidebar');

    gsap.from(panel, {
      opacity: 0,
      y: 90,
      scale: 0.96,
      filter: 'blur(12px)',
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: content,
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
      onComplete: () => {
        this.map?.invalidateSize();
      },
    });

    gsap.from(sidebar, {
      opacity: 0,
      x: 70,
      scale: 0.96,
      filter: 'blur(10px)',
      duration: 0.95,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: content,
        start: 'top 78%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateCountryRanks(): void {
    const items = this.countryRanks?.map((item) => item.nativeElement) ?? [];

    if (!items.length) return;

    gsap.fromTo(
      items,
      {
        opacity: 0,
        x: 36,
        filter: 'blur(8px)',
      },
      {
        opacity: 1,
        x: 0,
        filter: 'blur(0px)',
        stagger: 0.05,
        duration: 0.45,
        ease: 'power3.out',
      },
    );
  }
}