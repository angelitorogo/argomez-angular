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
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LogsService } from '../../../../shared/services/logs.service';

gsap.registerPlugin(ScrollTrigger);

type DetailSection = {
  title: string;
  items: string[];
};

type DetailImage = {
  src: string;
  alt: string;
};

@Component({
  selector: 'app-tool-cameras-detail',
  templateUrl: './tool-cameras-detail.component.html',
  styleUrl: './tool-cameras-detail.component.css',
})
export class ToolCamerasDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('detailHero', { static: false })
  detailHero?: ElementRef<HTMLElement>;

  @ViewChild('heroContent', { static: false })
  heroContent?: ElementRef<HTMLElement>;

  @ViewChild('heroPreview', { static: false })
  heroPreview?: ElementRef<HTMLElement>;

  @ViewChild('previewImage', { static: false })
  previewImage?: ElementRef<HTMLElement>;

  @ViewChildren('detailCard')
  detailCards?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('detailSection')
  detailSections?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('techChip')
  techChips?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('architectureStep')
  architectureSteps?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('flowStep')
  flowSteps?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('galleryItem')
  galleryItems?: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('detailPage', { static: false })
  detailPage?: ElementRef<HTMLElement>;

  @ViewChild('flowCard', { static: false })
  flowCard?: ElementRef<HTMLElement>;

  @ViewChildren('architectureListItem')
  architectureListItems?: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('architectureCard', { static: false })
  architectureCard?: ElementRef<HTMLElement>;

  @ViewChildren('architectureConnector')
  architectureConnectors?: QueryList<ElementRef<SVGPathElement>>;

  @ViewChildren('architectureMobileText')
  architectureMobileTexts?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('architectureMobileArrow')
  architectureMobileArrows?: QueryList<ElementRef<HTMLElement>>;

  private gsapContext?: gsap.Context;

  readonly hero = {
    kicker: 'Herramientas propias',
    title: 'Servicio de cámaras web',
    intro: 'Proyecto técnico orientado a detectar cámaras conectadas al sistema, listar dispositivos disponibles y preparar su visualización desde una interfaz web segura. La página pública muestra el enfoque funcional, la estructura y el flujo técnico sin exponer streams ni dispositivos reales.',
    status: 'Acceso restringido',
    image: {
      src: 'assets/images/owner/tool_camera.png',
      alt: 'Captura de ejemplo del listado de cámaras',
    },
  };

  readonly stack = [
    'Angular', 
    'NestJS', 
    'NATS', 
    'JWT', 
    'CSRF'
  ];

  readonly sections: DetailSection[] = [
    {
      title: 'Objetivo',
      items: [
        'Detectar cámaras conectadas al sistema host.',
        'Listar dispositivos disponibles desde una interfaz web.',
        'Controlar el acceso mediante autenticación y rol.',
        'Preparar una visualización segura del stream en entorno privado.',
      ],
    },
    {
      title: 'Funcionalidades principales',
      items: [
        'Listado de cámaras detectadas.',
        'Selección de dispositivo de vídeo.',
        'Vista preparada para stream o snapshot.',
        'Integración con gateway y microservicio dedicado.',
      ],
    },
    {
      title: 'Medidas de protección',
      items: [
        'No se publica ningún stream real.',
        'No se muestran identificadores sensibles del sistema.',
        'El acceso real queda restringido al entorno privado.',
        'La parte pública actúa como explicación técnica, no como panel operativo.',
      ],
    },
  ];

  readonly architectureFlow = [
    'Angular',
    'Gateway',
    'NATS',
    'Microservicio cámaras',
  ];

  readonly architecture = [
    'Frontend Angular dentro del dashboard.',
    'Paso por client-gateway para centralizar acceso.',
    'Comunicación interna mediante NATS.',
    'Microservicio especializado para cámaras y validaciones.',
  ];

  readonly flow = [
    'El usuario autenticado accede a la interfaz.',
    'El frontend solicita al gateway el listado disponible.',
    'El gateway valida sesión, permisos y contexto.',
    'El microservicio responde con la información permitida.',
    'La UI presenta la selección y la vista controlada.',
  ];

  readonly gallery: DetailImage[] = [
    {
      src: 'assets/images/owner/tool_camera_1.png',
      alt: 'Listado de cámaras disponibles',
    },
    {
      src: 'assets/images/owner/tool_camera_2.png',
      alt: 'Vista de selección del dispositivo',
    },
    {
      src: 'assets/images/owner/tool_camera_3.png',
      alt: 'Interfaz preparada para visualización privada',
    },
  ];

  constructor(private readonly logsService: LogsService) {}

  ngOnInit(): void {
    this.logsService.logEvent('dashboard.herramientas.camaras', 'tools', {
      module: 'dashboard',
      message: 'El usuario ha navegado a herramientas/cámaras',
      entityType: 'tools',
      entityId: 'herramientas/cámaras',
      metadata: {
        source: 'dashboard.herramientas.camaras',
      },
    });
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.initAnimations();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  private initAnimations(): void {
    const root = this.detailPage?.nativeElement;

    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateCards();
      this.animateSections();
      this.animateTechChips();
      this.animateArchitecture();
      this.animateFlow();
      this.animateGallery();
      this.animateHeroParallax();
    }, root);
  }

  private getViewportProfile() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isPortrait = height > width;

    return {
      isDesktopLarge:
        width > 1400,

      isLaptopSmall:
        width > 1100 && height <= 760,

      isTabletLandscape:
        width >= 768 &&
        width <= 1200 &&
        !isPortrait,

      isTabletPortraitLarge:
        width >= 901 &&
        width <= 1100 &&
        isPortrait,

      isTabletPortrait:
        width >= 768 &&
        width <= 900 &&
        isPortrait,

      isMobileLandscape:
        width <= 900 &&
        height <= 500,

      isMobile:
        width <= 720,

      isMobileSmall:
        width <= 420,
    };
  }
  
  private animateHero(): void {
    const heroContent = this.heroContent?.nativeElement;
    const heroPreview = this.heroPreview?.nativeElement;

    if (!heroContent) return;

    const kicker = heroContent.querySelector('.tool-detail-kicker');
    const title = heroContent.querySelector('.tool-detail-title');
    const intro = heroContent.querySelector('.tool-detail-intro');
    const meta = heroContent.querySelector('.tool-detail-meta');

    const timeline = gsap.timeline({
      defaults: {
        ease: 'power4.out',
        duration: 1.1,
      },
    });

    timeline
      .from(kicker, {
        opacity: 0,
        y: 24,
        scale: 0.96,
      })
      .from(
        title,
        {
          opacity: 0,
          y: 56,
          filter: 'blur(10px)',
        },
        '-=0.75'
      )
      .from(
        intro,
        {
          opacity: 0,
          y: 34,
        },
        '-=0.65'
      )
      .from(
        meta,
        {
          opacity: 0,
          y: 24,
        },
        '-=0.55'
      );

    if (heroPreview) {
      timeline.from(
        heroPreview,
        {
          opacity: 0,
          x: 90,
          y: 24,
          rotateY: -10,
          scale: 0.94,
          transformOrigin: 'center center',
        },
        '-=1'
      );
    }
  }

  private animateHeroParallax(): void {
    const hero = this.detailHero?.nativeElement;
    const preview = this.heroPreview?.nativeElement;
    const previewImage = this.previewImage?.nativeElement;

    if (!hero || !preview) return;

    gsap.to(preview, {
      yPercent: -10,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    if (previewImage) {
      gsap.to(previewImage, {
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  }

  private animateCards(): void {
    const cards =
      this.detailCards
        ?.map((item) => item.nativeElement)
        .filter(
          (card) =>
            !card.classList.contains('tool-detail-card--architecture') &&
            !card.classList.contains('tool-detail-card--flow') &&
            !card.classList.contains('tool-detail-card--gallery')
        ) ?? [];

    cards.forEach((card) => {
      gsap.from(card, {
        opacity: 0,
        y: 90,
        scale: 0.96,
        duration: 1,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      });
    });
  }

  private animateSections(): void {
    const sections = this.detailSections?.map((item) => item.nativeElement) ?? [];

    gsap.from(sections, {
      opacity: 0,
      y: 42,
      stagger: 0.12,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sections[0],
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private animateTechChips(): void {
    const chips = this.techChips?.map((item) => item.nativeElement) ?? [];

    gsap.from(chips, {
      opacity: 0,
      y: 18,
      scale: 0.88,
      stagger: 0.08,
      duration: 0.65,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: chips[0],
        start: 'top 84%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  private getArchitectureAnimationConfig() {
    const viewport = this.getViewportProfile();

    if (viewport.isMobileSmall) {
      return {
        start: 'top 96px',
        endMultiplier: 480,
        scrub: 0.6,
        y: 40,
        scale: 1,
      };
    }

    if (viewport.isMobileLandscape) {
      return {
        start: 'top 70px',
        endMultiplier: 320,
        scrub: 0.55,
        y: 35,
        scale: 0.98,
      };
    }

    if (viewport.isMobile) {
      return {
        start: 'top 88px',
        endMultiplier: 520,
        scrub: 0.72,
        y: 50,
        scale: 0.97,
      };
    }

    if (viewport.isTabletPortraitLarge) {
      return {
        start: 'top 82px',
        endMultiplier: 700,
        scrub: 0.9,
        y: 65,
        scale: 0.95,
      };
    }

    if (viewport.isTabletPortrait) {
      return {
        start: 'top 76px',
        endMultiplier: 620,
        scrub: 0.85,
        y: 60,
        scale: 0.95,
      };
    }

    if (viewport.isTabletLandscape) {
      return {
        start: 'top 60px',
        endMultiplier: 560,
        scrub: 0.8,
        y: 55,
        scale: 0.96,
      };
    }

    if (viewport.isLaptopSmall) {
      return {
        start: 'top 72px',
        endMultiplier: 540,
        scrub: 0.76,
        y: 55,
        scale: 0.96,
      };
    }

    return {
      start: 'top 20px',
      endMultiplier: 680,
      scrub: 0.8,
      y: 70,
      scale: 0.94,
    };
  }

  private animateArchitecture(): void {
    const architectureCard = this.architectureCard?.nativeElement;
    const steps = this.architectureSteps?.map((item) => item.nativeElement) ?? [];
    const listItems = this.architectureListItems?.map((item) => item.nativeElement) ?? [];
    const connectors = this.architectureConnectors?.map((item) => item.nativeElement) ?? [];
    const mobileTexts = this.architectureMobileTexts?.map((item) => item.nativeElement) ?? [];
    const mobileArrows = this.architectureMobileArrows?.map((item) => item.nativeElement) ?? [];

    if (!architectureCard || !steps.length) return;

    const viewport = this.getViewportProfile();
    const config = this.getArchitectureAnimationConfig();

    const isMobile =
      viewport.isMobile ||
      viewport.isMobileSmall ||
      viewport.isMobileLandscape;

    gsap.set(steps, {
      opacity: 0,
      y: config.y,
      scale: config.scale,
      filter: 'blur(10px)',
    });

    gsap.set(listItems, {
      opacity: 0,
      x: 24,
      filter: 'blur(8px)',
    });

    if (isMobile) {
      const originalTexts = mobileTexts.map(
        (item) => item.textContent?.trim() ?? ''
      );

      gsap.set(mobileArrows, {
        opacity: 0,
        y: -8,
      });

      mobileTexts.forEach((item) => {
        item.textContent = '';
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: architectureCard,
          start: config.start,
          end: () => `+=${steps.length * config.endMultiplier}`,
          scrub: config.scrub,
          pin: true,
          pinSpacing: true,
          pinType: 'fixed',
          anticipatePin: 0,
          invalidateOnRefresh: true,
          refreshPriority: 2,
        },
      });

      steps.forEach((step, index) => {
        const textElement = mobileTexts[index];
        const text = originalTexts[index] ?? '';
        const arrow = mobileArrows[index];
        const typeState = { progress: 0 };

        timeline.to(step, {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'back.out(1.35)',
        });

        if (textElement) {
          timeline.to(typeState, {
            progress: 1,
            duration: 1.05,
            ease: 'none',
            onUpdate: () => {
              const visibleCharacters = Math.floor(text.length * typeState.progress);
              textElement.textContent = text.slice(0, visibleCharacters);
            },
          });
        }

        if (arrow) {
          timeline.to(arrow, {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: 'power3.out',
          });
        }

        timeline.to({}, { duration: 0.3 });
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    connectors.forEach((path) => {
      const length = path.getTotalLength();

      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        opacity: 0,
        attr: {
          'marker-end': 'none',
        },
      });
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: architectureCard,
        start: config.start,
        end: () => `+=${steps.length * config.endMultiplier}`,
        scrub: config.scrub,
        pin: true,
        pinSpacing: true,
        pinType: 'fixed',
        anticipatePin: 0,
        invalidateOnRefresh: true,
        refreshPriority: 2,
      },
    });

    steps.forEach((step, index) => {
      const listItem = listItems[index];

      timeline.to(step, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.8,
        ease: 'back.out(1.35)',
      });

      if (listItem) {
        timeline.to(
          listItem,
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            duration: 0.55,
            ease: 'power3.out',
          },
          '<0.15'
        );
      }

      if (connectors[index]) {
        const connector = connectors[index];

        timeline.set(connector, {
          opacity: 1,
          attr: {
            'marker-end': 'none',
          },
        });

        timeline.to(connector, {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: function () {
            const progress = this['progress']();

            if (progress >= 0.985) {
              connector.setAttribute('marker-end', 'url(#architectureArrow)');
            } else {
              connector.setAttribute('marker-end', 'none');
            }
          },
          onReverseComplete: () => {
            connector.setAttribute('marker-end', 'none');
          },
        });
      }

      timeline.to({}, { duration: 0.3 });
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  private getFlowAnimationConfig() {
    const viewport = this.getViewportProfile();

    if (viewport.isMobileSmall) {
      return {
        start: 'top 96px',
        endMultiplier: 300,
        scrub: 0.65,
        y: 35,
        scale: 1,
      };
    }

    if (viewport.isMobileLandscape) {
      return {
        start: 'top 72px',
        endMultiplier: 240,
        scrub: 0.55,
        y: 30,
        scale: 0.98,
      };
    }

    if (viewport.isMobile) {
      return {
        start: 'top 90px',
        endMultiplier: 380,
        scrub: 0.7,
        y: 45,
        scale: 0.98,
      };
    }

    if (viewport.isTabletPortraitLarge) {
      return {
        start: 'top top-=200px',
        endMultiplier: 520,
        scrub: 0.85,
        y: 60,
        scale: 0.96,
      };
    }

    if (viewport.isTabletPortrait) {
      return {
        start: 'top top-=100px',
        endMultiplier: 430,
        scrub: 0.8,
        y: 60,
        scale: 0.96,
      };
    }

    if (viewport.isTabletLandscape) {
      return {
        start: 'top 58px',
        endMultiplier: 440,
        scrub: 0.78,
        y: 55,
        scale: 0.96,
      };
    }

    if (viewport.isLaptopSmall) {
      return {
        start: 'top 76px',
        endMultiplier: 390,
        scrub: 0.75,
        y: 50,
        scale: 0.96,
      };
    }

    return {
      start: 'top 20px',
      endMultiplier: 520,
      scrub: 0.8,
      y: 70,
      scale: 0.96,
    };
  }

  private animateFlow(): void {
    const flowCard = this.flowCard?.nativeElement;
    const steps = this.flowSteps?.map((item) => item.nativeElement) ?? [];

    if (!flowCard || !steps.length) return;

    const config = this.getFlowAnimationConfig();

    gsap.set(steps, {
      opacity: 0,
      y: config.y,
      scale: config.scale,
      filter: 'blur(10px)',
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: flowCard,
        start: config.start,
        end: () => `+=${steps.length * config.endMultiplier}`,
        scrub: config.scrub,
        pin: true,
        pinSpacing: true,
        pinType: 'fixed',
        anticipatePin: 0,
        invalidateOnRefresh: true,
        refreshPriority: 1,
      },
    });

    steps.forEach((step) => {
      timeline.to(step, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'power3.out',
        onStart: () => {
          step.classList.remove('shine');
          void step.offsetWidth;
          step.classList.add('shine');
        },
      });

      timeline.to(step, {
        duration: 0.7,
      });
    });

    ScrollTrigger.refresh();
  }

  private getGalleryAnimationConfig() {
    const viewport = this.getViewportProfile();

    if (viewport.isMobileSmall) {
      return {
        start: 'top 96px',
        endMultiplier: 300,
        scrub: 0.65,
        y: 35,
        scale: 1,
      };
    }

    if (viewport.isMobileLandscape) {
      return {
        start: 'top 72px',
        endMultiplier: 240,
        scrub: 0.55,
        y: 30,
        scale: 0.98,
      };
    }

    if (viewport.isMobile) {
      return {
        start: 'top 90px',
        endMultiplier: 380,
        scrub: 0.7,
        y: 45,
        scale: 0.98,
      };
    }

    if (viewport.isTabletPortraitLarge) {
      return {
        start: 'top top-=100px',
        endMultiplier: 520,
        scrub: 0.85,
        y: 60,
        scale: 0.96,
      };
    }

    if (viewport.isTabletPortrait) {
      return {
        start: 'top 100px',
        endMultiplier: 430,
        scrub: 0.8,
        y: 60,
        scale: 0.96,
      };
    }

    if (viewport.isTabletLandscape) {
      return {
        start: 'top 58px',
        endMultiplier: 440,
        scrub: 0.78,
        y: 55,
        scale: 0.96,
      };
    }

    if (viewport.isLaptopSmall) {
      return {
        start: 'top 76px',
        endMultiplier: 390,
        scrub: 0.75,
        y: 50,
        scale: 0.96,
      };
    }

    return {
      start: 'top 20px',
      endMultiplier: 520,
      scrub: 0.8,
      y: 70,
      scale: 0.96,
    };
  }

  private animateGallery(): void {
    const items = this.galleryItems?.map((item) => item.nativeElement) ?? [];

    if (!items.length) return;

    const galleryCard = items[0].closest('.tool-detail-card--gallery') as HTMLElement | null;

    if (!galleryCard) return;

    const viewport = this.getViewportProfile();

    const isMobile =
      viewport.isMobile ||
      viewport.isMobileSmall;

    const config = this.getGalleryAnimationConfig();

    console.log(config)

    gsap.set(items[0], {
      opacity: 0,
      x: isMobile ? -90 : -180,
      y: isMobile ? 40 : 30,
      scale: 0.92,
      filter: 'blur(18px)',
    });

    gsap.set(items[1], {
      opacity: 0,
      x: 0,
      y: isMobile ? 120 : 180,
      scale: 0.92,
      filter: 'blur(18px)',
    });

    gsap.set(items[2], {
      opacity: 0,
      x: isMobile ? 90 : 180,
      y: isMobile ? 40 : 30,
      scale: 0.92,
      filter: 'blur(18px)',
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: galleryCard,
        start: config.start,
        end: () => isMobile
          ? `+=${items.length * 300}`
          : `+=${items.length * 360}`,
        scrub: 0.85,
        pin: true,
        pinSpacing: true,
        pinType: 'fixed',
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
      },
    });

    timeline
      .to(items[0], {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'power4.out',
      })
      .to(
        items[1],
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power4.out',
        },
        '+=0.18'
      )
      .to(
        items[2],
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power4.out',
        },
        '+=0.18'
      )
      .to({}, { duration: isMobile ? 1.8 : 0.45 });

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  trackByText(_index: number, item: string): string {
    return item;
  }

  trackBySectionTitle(_index: number, item: DetailSection): string {
    return item.title;
  }

  trackByImage(_index: number, item: DetailImage): string {
    return item.src;
  }

  

  
}

