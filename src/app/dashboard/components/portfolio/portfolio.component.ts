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

import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

import { LogsService } from '../../../shared/services/logs.service';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

type PortfolioLink = {
  label: string;
  href: string;
};

type PortfolioProject = {
  title: string;
  subtitle: string;
  alias: string;
  description: string;
  image: string;
  status: 'En producción' | 'En desarrollo' | 'Demo' | 'Privado';
  year: string;
  stack: string[];
  highlights: string[];
  links: PortfolioLink[];
};

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css',
})
export class PortfolioComponent implements OnInit, AfterViewInit, OnDestroy {
  expandedProjectIndex: number | null = null;
  activeProjectIndex = 0;

  readonly hero = {
    kicker: 'Desarrollo web y aplicaciones',
    title: 'Portfolio',
    intro:
      'Una selección de proyectos personales y técnicos en los que he trabajado, centrados en frontend, backend, arquitectura de servicios, integración de APIs y experiencia de usuario.',
  };

  readonly projects: PortfolioProject[] = [
    {
      title: 'La Dama del Cancho',
      alias: 'lddc-app',
      subtitle: 'App de rutas y tracking GPS',
      description:
        'Aplicación Android desarrollada como proyecto personal para la grabación de recorridos GPS, generación de archivos GPX y visualización de rutas sobre mapa con perfil de elevación. Combina experiencia en sistemas con desarrollo móvil moderno para crear una herramienta funcional y práctica.',
      image: 'assets/images/webs/app-1.jpeg',
      status: 'En desarrollo',
      year: '2025 - 2026',
      stack: ['Flutter', 'Riverpod', 'Google Maps', 'PostgreSQL', 'Dio', 'GPX', 'NestJS'],
      highlights: [
        'Grabación de tracks en tiempo real',
        'Exportación de rutas en formato GPX',
        'Perfil de elevación sincronizado con el mapa',
        'Gestión de imágenes y datos asociados a cada ruta',
      ],
      links: [
        {
          label: 'Descargar APK',
          href: '/assets/downloads/ladamadelcancho.apk',
        },
      ],
    },
    {
      title: 'La Dama del Cancho',
      subtitle: 'Web de rutas de senderismo',
      alias: 'lddc',
      description:
        'Proyecto web centrado en la publicación y exploración de rutas de senderismo, con mapas interactivos, perfiles de elevación, galerías de imágenes y fichas detalladas. Desarrollado como evolución natural hacia tecnologías web modernas aplicadas a proyectos propios.',
      image: 'assets/images/webs/lddc-1.png',
      status: 'En producción',
      year: '2025-2026',
      stack: ['Angular', 'NestJS', 'NATS', 'PostgreSQL', 'Prisma', 'JWT', 'CSRF', 'Docker'],
      highlights: [
        'Interfaz visual para consulta de rutas',
        'Mapas, estadísticas y perfil de altitud',
        'Backend modular basado en microservicios',
        'Sistema preparado para autenticación y gestión de contenido',
      ],
      links: [{ label: 'Ver proyecto', href: 'https://ladamadelcancho.com' }],
    },
    {
      title: 'SALA 2',
      subtitle: 'Plataforma web de cine y series',
      alias: 'sala2',
      description:
        'Proyecto personal enfocado en el desarrollo frontend con Angular, creando una interfaz visual moderna para explorar contenido de cine y series. Incluye integración con APIs externas y una estructura preparada para evolucionar hacia un backend completo.',
      image: 'assets/images/webs/sala2-1.png',
      status: 'Demo',
      year: '2025',
      stack: ['Angular', 'TypeScript', 'TMDB API', 'PostgreSQL', 'NestJS', 'NATS'],
      highlights: [
        'Diseño visual dark/glass consistente',
        'Navegación responsive',
        'Consumo de API externa (TMDB)',
        'Base preparada para autenticación y backend',
      ],
      links: [{ label: 'Ver proyecto', href: 'https://sala2.argomez.com' }],
    },
    {
      title: 'MeteoWeather',
      subtitle: 'Web de información meteorológica',
      alias: 'meteo-weather',
      description:
        'Aplicación web desarrollada como proyecto personal para consultar información meteorológica de forma sencilla y visual, integrando datos externos mediante API y enfocada en una experiencia clara y rápida para el usuario.',
      image: 'assets/images/webs/meteo-1.png',
      status: 'Demo',
      year: '2025',
      stack: ['Angular', 'TypeScript', 'API REST', 'CSS'],
      highlights: [
        'Consulta meteorológica por ubicación',
        'Integración con API externa (Open-Meteo)',
        'Interfaz clara y orientada a consulta rápida',
        'Diseño responsive',
      ],
      links: [{ label: 'Ver proyecto', href: 'https://meteo-weather.argomez.com/' }],
    },
  ];

  @ViewChild('portfolioHero') portfolioHero?: ElementRef<HTMLElement>;
  @ViewChild('portfolioShowcase') portfolioShowcase?: ElementRef<HTMLElement>;

  @ViewChildren('portfolioCase') portfolioCases?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('portfolioStage') portfolioStages?: QueryList<ElementRef<HTMLElement>>;

  private portfolioGsapContext?: gsap.Context;
  private routeSubscription?: Subscription;
  private viewInitialized = false;
  private pendingProjectAlias: string | null = null;

  constructor(
    private readonly logsService: LogsService,
    private readonly ngZone: NgZone,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.logsService.logEvent('dashboard.portfolio', 'portfolio', {
      module: 'dashboard',
      message: 'El usuario ha navegado a portfolio',
      entityType: 'portfolio',
      entityId: 'dashboard/portfolio',
      metadata: {
        source: 'dashboard.portfolio',
      },
    });

    this.routeSubscription = this.route.queryParamMap.subscribe((params) => {
      const projectAlias = params.get('project');

      if (!projectAlias) return;

      this.pendingProjectAlias = projectAlias;

      if (this.viewInitialized) {
        this.scheduleScrollToProject(projectAlias);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initPortfolioAnimations();
    this.viewInitialized = true;

    const initialProjectAlias =
      this.pendingProjectAlias ?? this.route.snapshot.queryParamMap.get('project');

    if (initialProjectAlias) {
      this.scheduleScrollToProject(initialProjectAlias);
    }
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.portfolioGsapContext?.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }

  toggleProject(index: number): void {
    this.expandedProjectIndex = this.expandedProjectIndex === index ? null : index;
  }

  isExpanded(index: number): boolean {
    return this.expandedProjectIndex === index;
  }

  selectProject(index: number): void {
    this.setActiveProject(index);

    ScrollTrigger.refresh();

    const trigger = ScrollTrigger.getById(`portfolio-case-${index}`);

    if (trigger) {
      window.scrollTo({
        top: trigger.start + 1,
        behavior: 'smooth',
      });

      return;
    }

    const caseElement = this.portfolioCases?.toArray()[index]?.nativeElement;

    if (!caseElement) return;

    const targetTop =
      caseElement.getBoundingClientRect().top +
      window.scrollY -
      120;

    window.scrollTo({
      top: Math.max(targetTop, 0),
      behavior: 'smooth',
    });
  }

  private scheduleScrollToProject(projectAlias: string): void {
    const projectIndex = this.projects.findIndex(
      (project) => project.alias === projectAlias,
    );

    if (projectIndex === -1) return;

    this.setActiveProject(projectIndex);

    let attempts = 0;

    const tryScroll = () => {
      attempts++;

      ScrollTrigger.refresh();

      const trigger = ScrollTrigger.getById(`portfolio-case-${projectIndex}`);

      if (!trigger && attempts < 10) {
        window.setTimeout(tryScroll, 150);
        return;
      }

      if (trigger) {
        window.scrollTo({
          top: trigger.start + 2,
          behavior: 'auto',
        });

        window.setTimeout(() => {
          ScrollTrigger.refresh();

          window.scrollTo({
            top: trigger.start + 2,
            behavior: 'smooth',
          });
        }, 120);

        return;
      }

      const caseElement = this.portfolioCases?.toArray()[projectIndex]?.nativeElement;

      if (!caseElement) return;

      const top =
        caseElement.getBoundingClientRect().top +
        window.scrollY -
        120;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth',
      });
    };

    window.setTimeout(tryScroll, 500);
  }

  trackByProject(index: number, item: PortfolioProject): string {
    return `${index}-${item.title}-${item.subtitle}`;
  }

  trackByText(_index: number, item: string): string {
    return item;
  }

  isExternalLink(url: string): boolean {
    return /^https?:\/\//.test(url);
  }

  linkActions(ext: boolean, alias: string): void {
    if (ext) {
      this.logsService.logEvent(`frontend.portfolio.${alias}`, 'https', {
        module: 'dashboard',
        message: `El usuario ha navegado a ${alias}`,
        entityType: 'https',
        entityId: alias,
        metadata: {
          source: `portfolio.navigate.${alias}`,
        },
      });

      return;
    }

    this.logsService.logEvent(`frontend.portfolio.${alias}`, 'apk', {
      module: 'dashboard',
      message: `El usuario ha descargado ${alias}`,
      entityType: 'apk',
      entityId: 'LaDamaDelCanchoApp',
      metadata: {
        source: `portfolio.download.${alias}`,
      },
    });
  }

  private initPortfolioAnimations(): void {
    if (!this.portfolioShowcase?.nativeElement) return;

    gsap.registerPlugin(ScrollTrigger);

    this.ngZone.runOutsideAngular(() => {
      this.portfolioGsapContext = gsap.context(() => {
        this.animateHero();
        this.animateCases();

        window.setTimeout(() => ScrollTrigger.refresh(), 250);
      });
    });
  }

  private animateHero(): void {
    if (!this.portfolioHero?.nativeElement) return;

    const hero = this.portfolioHero.nativeElement;

    gsap.fromTo(
      hero.querySelectorAll('.portfolio-hero__eyebrow, .portfolio-title, .portfolio-intro, .portfolio-hero__summary'),
      {
        y: 60,
        opacity: 0,
        filter: 'blur(16px)',
      },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        stagger: 0.1,
        duration: 1,
        ease: 'power3.out',
      },
    );
  }

  private animateCases(): void {
    if (!this.portfolioCases?.length) return;

    const cases = this.portfolioCases.toArray().map((item) => item.nativeElement);

    gsap.matchMedia().add('(min-width: 901px)', () => {
      cases.forEach((caseElement, index) => {
        const fullImageBox = caseElement.querySelector('.portfolio-case__image-full') as HTMLElement | null;
        const fullImage = caseElement.querySelector('.portfolio-case__image-full img') as HTMLElement | null;

        const imageBox = caseElement.querySelector('.portfolio-case__image') as HTMLElement | null;
        const image = caseElement.querySelector('.portfolio-case__image img') as HTMLElement | null;

        const content = caseElement.querySelector('.portfolio-case__content') as HTMLElement | null;
        const panel = caseElement.querySelector('.portfolio-case__panel') as HTMLElement | null;
        const progress = caseElement.querySelector('.portfolio-case__progress-fill') as HTMLElement | null;

        const kicker = caseElement.querySelector('.portfolio-case__kicker') as HTMLElement | null;
        const title = caseElement.querySelector('.portfolio-case__content h2') as HTMLElement | null;
        const description = caseElement.querySelector('.portfolio-case__content p') as HTMLElement | null;
        const stack = caseElement.querySelector('.portfolio-case__stack') as HTMLElement | null;
        const actions = caseElement.querySelector('.portfolio-case__actions') as HTMLElement | null;

        if (
          !fullImageBox ||
          !fullImage ||
          !imageBox ||
          !image ||
          !content ||
          !panel ||
          !progress ||
          !kicker ||
          !title ||
          !description ||
          !stack ||
          !actions
        ) {
          return;
        }

        gsap.set(fullImageBox, {
          opacity: 1,
          scale: 1,
          filter: 'blur(0px)',
          clipPath: 'inset(0% 0% 0% 0% round 34px)',
        });

        gsap.set(fullImage, {
          scale: 1.14,
          filter: 'saturate(0.85) contrast(1.08) brightness(0.78)',
        });

        gsap.set(imageBox, {
          opacity: 0,
          scale: 0.94,
          y: 40,
          filter: 'blur(16px)',
        });

        gsap.set(image, {
          scale: 1.08,
          filter: 'saturate(1.05) contrast(1.08) brightness(0.9)',
        });

        gsap.set(content, {
          opacity: 0,
          x: 80,
          filter: 'blur(18px)',
          pointerEvents: 'none',
        });

        gsap.set([kicker, title, description, stack, actions], {
          opacity: 0,
          y: 42,
          filter: 'blur(14px)',
        });

        gsap.set(panel, {
          maxHeight: 0,
          marginTop: 0,
          paddingTop: 0,
          paddingBottom: 0,
          opacity: 0,
          y: 44,
          scale: 0.97,
          filter: 'blur(16px)',
          pointerEvents: 'none',
        });

        gsap.set(progress, {
          scaleX: 0,
          transformOrigin: 'left center',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: `portfolio-case-${index}`,
            trigger: caseElement,
            start: 'top 20px',
            end: '+=2400',
            scrub: 1,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => this.setActiveProject(index),
            onEnterBack: () => this.setActiveProject(index),
          },
        });

        tl.to(progress, {
          scaleX: 0.12,
          ease: 'none',
          duration: 0.12,
        }, 0);

        tl.to(fullImage, {
          scale: 1.04,
          filter: 'saturate(1.08) contrast(1.08) brightness(0.92)',
          ease: 'none',
          duration: 0.35,
        }, 0);

        tl.to(fullImageBox, {
          opacity: 0,
          scale: 0.92,
          filter: 'blur(18px)',
          clipPath: 'inset(8% 38% 8% 0% round 34px)',
          ease: 'power3.inOut',
          duration: 0.28,
        }, 0.28);

        tl.to(imageBox, {
          opacity: 1,
          scale: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.28,
        }, 0.32);

        tl.to(progress, {
          scaleX: 0.32,
          ease: 'none',
          duration: 0.22,
        }, 0.32);

        tl.to(content, {
          opacity: 1,
          x: 0,
          filter: 'blur(0px)',
          pointerEvents: 'auto',
          ease: 'power3.out',
          duration: 0.18,
        }, 0.46);

        tl.to(kicker, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.12,
        }, 0.54);

        tl.to(title, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.16,
        }, 0.62);

        tl.to(description, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.16,
        }, 0.72);

        tl.to(stack, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.16,
        }, 0.82);

        tl.to(actions, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power3.out',
          duration: 0.16,
        }, 0.92);

        tl.to(progress, {
          scaleX: 0.72,
          ease: 'none',
          duration: 0.42,
        }, 0.58);

        tl.to(panel, {
          maxHeight: 560,
          marginTop: 20,
          paddingTop: 16,
          paddingBottom: 16,
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          pointerEvents: 'auto',
          ease: 'power3.out',
          duration: 0.32,
        }, 1.08);

        tl.to(progress, {
          scaleX: 1,
          ease: 'none',
          duration: 0.3,
        }, 1.08);
      });
    });

    gsap.matchMedia().add('(max-width: 900px)', () => {
      const hero = this.portfolioHero?.nativeElement;

      if (hero) {
        gsap.fromTo(
          hero.querySelectorAll(
            '.portfolio-hero__eyebrow, .portfolio-title, .portfolio-intro',
          ),
          {
            y: 36,
            opacity: 0,
            filter: 'blur(14px)',
          },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            stagger: 0.08,
            duration: 0.9,
            ease: 'power3.out',
          },
        );

        gsap.fromTo(
          hero.querySelectorAll('.portfolio-hero-card'),
          {
            y: 70,
            opacity: 0,
            rotateX: 12,
            scale: 0.94,
            filter: 'blur(16px)',
          },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            scale: 1,
            filter: 'blur(0px)',
            stagger: 0.12,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: hero.querySelector('.portfolio-hero__summary'),
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      }

      cases.forEach((caseElement, index) => {
        const meta = caseElement.querySelector('.portfolio-case__meta');
        const imageBox = caseElement.querySelector('.portfolio-case__image');
        const image = caseElement.querySelector('.portfolio-case__image img');
        const contentItems = caseElement.querySelectorAll(
          '.portfolio-case__kicker, .portfolio-case__content h2, .portfolio-case__content p, .portfolio-case__stack, .portfolio-case__actions',
        );
        const panel = caseElement.querySelector('.portfolio-case__panel');
        const progress = caseElement.querySelector('.portfolio-case__progress-fill');

        ScrollTrigger.create({
          trigger: caseElement,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => this.setActiveProject(index),
          onEnterBack: () => this.setActiveProject(index),
        });

        gsap.fromTo(
          caseElement,
          {
            opacity: 0.45,
            scale: 0.96,
          },
          {
            opacity: 1,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: caseElement,
              start: 'top 88%',
              end: 'top 38%',
              scrub: 1,
            },
          },
        );

        gsap.fromTo(
          meta,
          {
            y: 30,
            opacity: 0,
            filter: 'blur(12px)',
          },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: caseElement,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );

        gsap.fromTo(
          imageBox,
          {
            y: 60,
            opacity: 0,
            scale: 0.92,
            rotateX: 10,
            filter: 'blur(16px)',
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotateX: 0,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: imageBox,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          },
        );

        gsap.to(image, {
          yPercent: -8,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: imageBox,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.fromTo(
          contentItems,
          {
            y: 34,
            opacity: 0,
            filter: 'blur(12px)',
          },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            stagger: 0.08,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: caseElement.querySelector('.portfolio-case__content'),
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );

        gsap.fromTo(
          panel,
          {
            y: 42,
            opacity: 0,
            scale: 0.96,
            filter: 'blur(14px)',
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: panel,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          },
        );

        gsap.fromTo(
          progress,
          {
            scaleX: 0,
            transformOrigin: 'left center',
          },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: caseElement,
              start: 'top 80%',
              end: 'bottom 30%',
              scrub: true,
            },
          },
        );
      });
    });
  }

  private setActiveProject(index: number): void {
    this.ngZone.run(() => {
      this.activeProjectIndex = index;
    });
  }
}