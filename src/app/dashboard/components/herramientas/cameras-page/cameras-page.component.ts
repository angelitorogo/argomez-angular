import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { Subscription, filter, interval } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { CameraService } from '../../../services/camera.service';
import {
  CameraItem,
  CameraUser,
} from '../../../interfaces/camera.interface';
import { environment } from '../../../../../environments/environment';
import { UpdateUserResponse } from '../../../../auth/interfaces/update-user.interface';

@Component({
  selector: 'app-cameras',
  templateUrl: './cameras-page.component.html',
  styleUrls: ['./cameras-page.component.css'],
})
export class CamerasComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('camerasPage') camerasPage?: ElementRef<HTMLElement>;
  @ViewChild('heroContent') heroContent?: ElementRef<HTMLElement>;
  @ViewChild('heroPanel') heroPanel?: ElementRef<HTMLElement>;
  @ViewChild('streamImg') streamImgRef?: ElementRef<HTMLImageElement>;
  @ViewChild('snapshotImg') snapshotImgRef?: ElementRef<HTMLImageElement>;

  @ViewChildren('cameraPanel') cameraPanels?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('cameraItem') cameraItems?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('viewerCard') viewerCards?: QueryList<ElementRef<HTMLElement>>;

  user: CameraUser | null = null;
  userImage: string | null = null;
  cameras: CameraItem[] = [];
  selectedCameraId: string | null = null;

  snapshotUrl: string | null = null;
  streamUrl: string | null = null;

  isLoadingUser = false;
  isLoadingCameras = false;
  isStartingStream = false;
  isRefreshingSnapshot = false;
  isStreamExpanded = false;
  errorMessage = '';

  accessDenied = false;

  private routerEventsSub?: Subscription;
  private pollingSub?: Subscription;
  private gsapContext?: gsap.Context;

  constructor(
    private readonly cameraService: CameraService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.routerEventsSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        this.stopStream();
      });

    this.loadUser();
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animatePanels();
      this.animateCameraItems();
      this.animateViewerCards();
    }, this.camerasPage?.nativeElement);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  ngOnDestroy(): void {
    this.routerEventsSub?.unsubscribe();
    this.stopPolling();
    this.stopStream();
    this.clearSnapshot();

    this.gsapContext?.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }

  @HostListener('window:beforeunload')
  handleBeforeUnload(): void {
    this.stopStream();
    this.clearSnapshot();
  }

  @HostListener('document:keydown.escape')
  handleEscape(): void {
    if (this.isStreamExpanded) {
      this.isStreamExpanded = false;
      document.body.style.overflow = '';
    }
  }

  private animateHero(): void {
    const content = this.heroContent?.nativeElement;
    const panel = this.heroPanel?.nativeElement;

    if (!content || !panel) return;

    gsap.from(content, {
      opacity: 0,
      x: -120,
      filter: 'blur(14px)',
      duration: 1.1,
      ease: 'power4.out',
    });

    gsap.from(panel, {
      opacity: 0,
      x: 120,
      y: 40,
      scale: 0.96,
      filter: 'blur(16px)',
      duration: 1.15,
      ease: 'power4.out',
      delay: 0.12,
    });
  }

  private animatePanels(): void {
    const panels = this.cameraPanels?.map((item) => item.nativeElement) ?? [];

    if (!panels.length) return;

    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        {
          opacity: 0,
          y: 80,
          scale: 0.96,
          filter: 'blur(14px)',
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.95,
          ease: 'power4.out',
          clearProps: 'transform,filter,opacity',
          scrollTrigger: {
            trigger: panel,
            start: 'top 86%',
            toggleActions: 'play none none none',
            once: true,
          },
        }
      );
    });
  }

  private animateCameraItems(): void {
    const items = this.cameraItems?.map((item) => item.nativeElement) ?? [];

    if (!items.length) return;

    gsap.from(items, {
      opacity: 0,
      y: 28,
      scale: 0.98,
      filter: 'blur(8px)',
      duration: 0.65,
      ease: 'power3.out',
      stagger: 0.045,
      scrollTrigger: {
        trigger: items[0],
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateViewerCards(): void {
    const cards = this.viewerCards?.map((item) => item.nativeElement) ?? [];

    if (!cards.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 70,
      scale: 0.96,
      filter: 'blur(14px)',
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: cards[0],
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  getUserImage(user: UpdateUserResponse | null): string | null {
    if (!user?.image) return null;

    return `${environment.API_URL}/files/${user.image}?v=${user.updated_at ?? Date.now()}`;
  }

  loadUser(): void {
    if (this.accessDenied) return;

    this.isLoadingUser = true;
    this.errorMessage = '';

    this.cameraService.getMe().subscribe({
      next: (response) => {
        this.user = response.user;
        this.userImage = this.getUserImage(this.user);
        this.isLoadingUser = false;

        this.startPolling();
        this.loadCameras(true, true);

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      },
      error: (error) => {
        this.isLoadingUser = false;

        if (this.isForbidden(error)) {
          this.handleAccessDenied();
          return;
        }

        this.errorMessage =
          'No se pudo validar el usuario en el servicio de cámaras.';
      },
    });
  }

  loadCameras(forceRefresh = false, showLoading = true): void {
    if (this.accessDenied) return;

    if (showLoading) {
      this.isLoadingCameras = true;
    }

    this.cameraService.getCameras(forceRefresh).subscribe({
      next: (response) => {
        this.cameras = response.cameras ?? [];
        this.isLoadingCameras = false;

        if (!this.cameras.length) {
          this.selectedCameraId = null;
          this.stopStream();
          this.clearSnapshot();

          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
          });

          return;
        }

        if (
          !this.selectedCameraId ||
          !this.cameras.some((camera) => camera.id === this.selectedCameraId)
        ) {
          this.selectedCameraId = this.cameras[0].id;
        }

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      },
      error: (error) => {
        console.error('Error al obtener cámaras:', error);
        this.isLoadingCameras = false;

        if (this.isForbidden(error)) {
          this.handleAccessDenied();
          return;
        }

        this.errorMessage = 'No se pudieron obtener las cámaras disponibles.';
      },
    });
  }

  selectCamera(cameraId: string): void {
    if (this.accessDenied) return;

    if (this.selectedCameraId === cameraId) {
      return;
    }

    this.stopStream();
    this.clearSnapshot();
    this.selectedCameraId = cameraId;
    this.loadSnapshot();

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  reloadAll(): void {
    if (this.accessDenied) return;

    this.stopStream();
    this.clearSnapshot();
    this.loadUser();
  }

  loadSnapshot(): void {
    if (this.accessDenied || !this.selectedCamera) return;

    if (this.selectedCamera.usage.activeStreams > 0 || this.streamUrl) {
      this.errorMessage =
        'Detén primero el stream de esta cámara antes de solicitar un snapshot.';
      return;
    }

    this.errorMessage = '';
    this.isRefreshingSnapshot = true;
    this.clearSnapshot();

    this.snapshotUrl = `${this.cameraService.getSnapshotUrl(
      this.selectedCamera.id,
    )}?t=${Date.now()}`;

    setTimeout(() => {
      this.isRefreshingSnapshot = false;
      this.loadCameras(false, false);
    }, 600);
  }

  startStream(): void {
    if (this.accessDenied || !this.selectedCamera) return;

    this.errorMessage = '';
    this.stopStream();
    this.clearSnapshot();

    this.isStartingStream = true;
    this.streamUrl = `${this.cameraService.getStreamUrl(
      this.selectedCamera.id,
    )}?t=${Date.now()}`;

    setTimeout(() => {
      this.isStartingStream = false;
      this.loadCameras(false, false);
    }, 600);
  }

  stopStream(): void {
    this.isStreamExpanded = false;
    document.body.style.overflow = '';
    this.hardResetImage(this.streamImgRef?.nativeElement);
    this.streamUrl = null;
    this.isStartingStream = false;

    if (this.accessDenied) return;

    setTimeout(() => {
      this.loadCameras(false, false);
    }, 300);
  }

  clearSnapshot(): void {
    this.hardResetImage(this.snapshotImgRef?.nativeElement);
    this.snapshotUrl = null;
    this.isRefreshingSnapshot = false;
  }

  toggleStreamExpanded(): void {
    if (!this.streamUrl) return;

    if (!this.isStreamExpanded) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });

      document.body.style.overflow = 'hidden';

      setTimeout(() => {
        this.isStreamExpanded = true;
      }, 250);

      return;
    }

    document.body.style.overflow = '';
    this.isStreamExpanded = false;
  }

  closeExpandedStream(): void {
    document.body.style.overflow = '';
    this.isStreamExpanded = false;
  }

  private hardResetImage(element?: HTMLImageElement | null): void {
    if (!element) return;

    try {
      element.src = '';
      element.removeAttribute('src');
    } catch (error) {
      console.warn('No se pudo resetear img', error);
    }
  }

  getCameraStatusLabel(camera: CameraItem): string {
    if (camera.usage.activeStreams > 0) {
      return `Streaming (${camera.usage.activeStreams})`;
    }

    if (camera.usage.activeSnapshots > 0) {
      return `Snapshot (${camera.usage.activeSnapshots})`;
    }

    return 'Libre';
  }

  getCameraStatusClass(camera: CameraItem): string {
    if (camera.usage.activeStreams > 0) {
      return 'camera-status--stream';
    }

    if (camera.usage.activeSnapshots > 0) {
      return 'camera-status--snapshot';
    }

    return 'camera-status--free';
  }

  get selectedCamera(): CameraItem | undefined {
    return this.cameras.find((camera) => camera.id === this.selectedCameraId);
  }

  private startPolling(): void {
    this.stopPolling();

    this.pollingSub = interval(5000).subscribe(() => {
      if (this.accessDenied) return;
      this.loadCameras(false, false);
    });
  }

  private stopPolling(): void {
    this.pollingSub?.unsubscribe();
    this.pollingSub = undefined;
  }

  private isForbidden(error: unknown): boolean {
    return error instanceof HttpErrorResponse && error.status === 403;
  }

  private handleAccessDenied(): void {
    this.accessDenied = true;
    this.isStreamExpanded = false;
    document.body.style.overflow = '';
    this.stopPolling();
    this.stopStream();
    this.clearSnapshot();
    this.isLoadingUser = false;
    this.isLoadingCameras = false;
    this.errorMessage = 'Acceso denegado';
  }
}