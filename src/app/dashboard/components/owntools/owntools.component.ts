import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

type ToolLink = {
  label: string;
  href: string;
  external?: boolean;
};

type ToolItem = {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  status: 'Demo simulada' | 'Acceso restringido' | 'Privado';
  stack: string[];
  features: string[];
  note: string;
  links: ToolLink[];
};

@Component({
  selector: 'app-own-tools',
  templateUrl: './owntools.component.html',
  styleUrl: './owntools.component.css',
})
export class OwnToolsComponent implements AfterViewInit, OnDestroy {
  activeToolIndex = 0;

  readonly hero = {
    kicker: 'Herramientas propias',
    title: 'Utilidades y servicios técnicos',
    intro:
      'Una selección de herramientas y servicios desarrollados como proyectos técnicos personales. Aquí muestro su enfoque funcional y su arquitectura sin exponer datos reales, dispositivos ni recursos sensibles del entorno.',
  };

  readonly tools: ToolItem[] = [
    {
      title: 'Cámaras web',
      subtitle: 'Detección y acceso controlado a dispositivos de vídeo',
      description:
        'Proyecto técnico orientado a detectar cámaras conectadas al sistema, listar dispositivos disponibles y preparar su visualización desde una interfaz web segura. En esta sección se presenta como demostración controlada, sin exponer cámaras reales ni streams públicos.',
      image: 'assets/images/owner/tool_camera.png',
      status: 'Acceso restringido',
      stack: ['Angular', 'NestJS', 'NATS', 'JWT', 'CSRF'],
      features: [
        'Listado de cámaras detectadas',
        'Acceso protegido por autenticación y rol',
        'Integración con gateway y microservicio dedicado',
        'Preparado para visualización segura del stream',
      ],
      note:
        'La funcionalidad real existe en entorno privado. Aquí solo se muestra el concepto y la estructura.',
      links: [{ label: 'Ver detalle', href: '/dashboard/herramientas/camaras' }],
    },
    {
      title: 'Explorador de archivos',
      subtitle: 'Navegación segura del sistema de archivos',
      description:
        'Herramienta web para navegar por directorios del servidor y descargar archivos de forma controlada. La vista pública utiliza contenido simulado para evitar exponer rutas o datos reales.',
      image: 'assets/images/owner/tool_datos.png',
      status: 'Acceso restringido',
      stack: ['Angular', 'NestJS', 'NATS', 'JWT', 'CSRF', 'Docker'],
      features: [
        'Listado de carpetas y archivos',
        'Descarga controlada de recursos',
        'Validación de acceso en backend',
        'Arquitectura modular integrada con gateway',
      ],
      note:
        'Este contenido se limita a una representación explicativa del funcionamiento, la estructura y el flujo del sistema.',
      links: [{ label: 'Ver detalle', href: '/dashboard/herramientas/filesystem' }],
    },
    {
      title: 'Monitorización',
      subtitle: 'Estado general y métricas del sistema',
      description:
        'Servicio para supervisar recursos del sistema como CPU, memoria y estado general. En el portfolio se muestra como ejemplo visual con datos simulados.',
      image: 'assets/images/owner/tool_monitor.png',
      status: 'Acceso restringido',
      stack: ['Angular', 'NestJS', 'WebSocket', 'JWT', 'Docker'],
      features: [
        'Visualización de CPU y memoria',
        'Estado general del sistema',
        'Interfaz pensada para actualización en tiempo real',
        'Separación entre capa visual y datos sensibles',
      ],
      note:
        'Este contenido se limita a una representación explicativa del funcionamiento, la estructura y el flujo del sistema, sin publicar datos reales de infraestructura.',
      links: [{ label: 'Ver detalle', href: '/dashboard/herramientas/monitorizacion' }],
    },
  ];

  readonly principles = [
    'No se exponen dispositivos, rutas ni métricas reales del sistema.',
    'Las demos públicas deben trabajar con datos simulados o limitados.',
    'La arquitectura real permanece protegida detrás de autenticación y validaciones backend.',
  ];

  @ViewChild('toolsHero') toolsHero?: ElementRef<HTMLElement>;
  @ViewChild('toolsSafety') toolsSafety?: ElementRef<HTMLElement>;
  @ViewChild('toolsShowcase') toolsShowcase?: ElementRef<HTMLElement>;

  @ViewChildren('toolCase') toolCases?: QueryList<ElementRef<HTMLElement>>;

  private toolsGsapContext?: gsap.Context;

  constructor(private readonly ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.initToolsAnimations();
  }

  ngOnDestroy(): void {
    this.toolsGsapContext?.revert();
  }

  selectTool(index: number): void {
    const trigger = ScrollTrigger.getById(`tool-case-${index}`);

    if (trigger) {
      window.scrollTo({
        top: trigger.start + 1,
        behavior: 'smooth',
      });

      return;
    }

    const caseElement = this.toolCases?.toArray()[index]?.nativeElement;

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

  trackByTitle(_index: number, item: ToolItem): string {
    return item.title;
  }

  trackByText(_index: number, item: string): string {
    return item;
  }

  isExternalLink(url: string): boolean {
    return /^https?:\/\//.test(url);
  }

  private setActiveTool(index: number): void {
    this.ngZone.run(() => {
      this.activeToolIndex = index;
    });
  }

  private initToolsAnimations(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.ngZone.runOutsideAngular(() => {
      this.toolsGsapContext = gsap.context(() => {
        this.animateHero();
        this.animateToolCases();

        window.setTimeout(() => ScrollTrigger.refresh(), 250);
      });
    });
  }

  private animateHero(): void {
    if (!this.toolsHero?.nativeElement) return;

    const hero = this.toolsHero.nativeElement;

    gsap.fromTo(
      hero.querySelectorAll('.tools-kicker, .tools-title, .tools-intro, .tools-safety-card'),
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

  private animateToolCases(): void {
    if (!this.toolCases?.length) return;

    const cases = this.toolCases.toArray().map((item) => item.nativeElement);

    gsap.matchMedia().add('(min-width: 901px)', () => {
      cases.forEach((caseElement, index) => {
        const fullImageBox = caseElement.querySelector('.tool-case__image-full') as HTMLElement | null;
        const fullImage = caseElement.querySelector('.tool-case__image-full img') as HTMLElement | null;

        const imageBox = caseElement.querySelector('.tool-case__image') as HTMLElement | null;
        const image = caseElement.querySelector('.tool-case__image img') as HTMLElement | null;

        const content = caseElement.querySelector('.tool-case__content') as HTMLElement | null;
        const panel = caseElement.querySelector('.tool-case__panel') as HTMLElement | null;
        const progress = caseElement.querySelector('.tool-case__progress-fill') as HTMLElement | null;

        const kicker = caseElement.querySelector('.tool-case__kicker') as HTMLElement | null;
        const title = caseElement.querySelector('.tool-case__content h2') as HTMLElement | null;
        const description = caseElement.querySelector('.tool-case__content p') as HTMLElement | null;
        const stack = caseElement.querySelector('.tool-case__stack') as HTMLElement | null;
        const actions = caseElement.querySelector('.tool-case__actions') as HTMLElement | null;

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
            id: `tool-case-${index}`,
            trigger: caseElement,
            start: 'top 20px',
            end: '+=2400',
            scrub: 1,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => this.setActiveTool(index),
            onEnterBack: () => this.setActiveTool(index),
          },
        });

        tl.to(
          progress,
          {
            scaleX: 0.12,
            ease: 'none',
            duration: 0.12,
          },
          0,
        );

        tl.to(
          fullImage,
          {
            scale: 1.04,
            filter: 'saturate(1.08) contrast(1.08) brightness(0.92)',
            ease: 'none',
            duration: 0.35,
          },
          0,
        );

        tl.to(
          fullImageBox,
          {
            opacity: 0,
            scale: 0.92,
            filter: 'blur(18px)',
            clipPath: 'inset(8% 38% 8% 0% round 34px)',
            ease: 'power3.inOut',
            duration: 0.28,
          },
          0.28,
        );

        tl.to(
          imageBox,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.28,
          },
          0.32,
        );

        tl.to(
          progress,
          {
            scaleX: 0.32,
            ease: 'none',
            duration: 0.22,
          },
          0.32,
        );

        tl.to(
          content,
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            pointerEvents: 'auto',
            ease: 'power3.out',
            duration: 0.18,
          },
          0.46,
        );

        tl.to(
          kicker,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.12,
          },
          0.54,
        );

        tl.to(
          title,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.16,
          },
          0.62,
        );

        tl.to(
          description,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.16,
          },
          0.72,
        );

        tl.to(
          stack,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.16,
          },
          0.82,
        );

        tl.to(
          actions,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.16,
          },
          0.92,
        );

        tl.to(
          progress,
          {
            scaleX: 0.72,
            ease: 'none',
            duration: 0.42,
          },
          0.58,
        );

        tl.to(
          panel,
          {
            maxHeight: 680,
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
          },
          1.08,
        );

        tl.to(
          progress,
          {
            scaleX: 1,
            ease: 'none',
            duration: 0.3,
          },
          1.08,
        );
      });
    });

    gsap.matchMedia().add('(max-width: 900px)', () => {
      cases.forEach((caseElement, index) => {
        const meta = caseElement.querySelector('.tool-case__meta');
        const imageBox = caseElement.querySelector('.tool-case__image');
        const image = caseElement.querySelector('.tool-case__image img');
        const contentItems = caseElement.querySelectorAll(
          '.tool-case__kicker, .tool-case__content h2, .tool-case__content p, .tool-case__stack, .tool-case__actions, .tool-case__panel',
        );

        ScrollTrigger.create({
          trigger: caseElement,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => this.setActiveTool(index),
          onEnterBack: () => this.setActiveTool(index),
        });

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
          }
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
              trigger: caseElement.querySelector('.tool-case__content'),
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    });
  }
}