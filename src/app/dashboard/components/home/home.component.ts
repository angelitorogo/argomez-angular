import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Renderer2 } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';



type HomeAction = {
  label: string;
  href: string;
  external?: boolean;
  variant: 'primary' | 'secondary';
};

type HomeQuickLink = {
  title: string;
  description: string;
  href: string;
  chip: string;
};

type HomeProject = {
  title: string;
  alias: string;
  subtitle: string;
  description: string;
  image: string;
  status: string;
  href: string;
};

type HomeTool = {
  title: string;
  subtitle: string;
  status: 'Demo simulada' | 'Acceso restringido' | 'Privado';
  description: string;
  href: string;
};

interface StackIconItem {
  stack: string;
  icon: string;
  text: string;
}

interface StackViewItem {
  stack: string;
  icon: SafeHtml;
  text: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {

  readonly hero = {
    kicker: 'Portfolio técnico personal',
    title:
      'Experiencia real en IT, aplicada a proyectos propios y desarrollo moderno',
    intro:
      'Una web personal donde reúno mi trayectoria en sistemas, mis proyectos de desarrollo y varias herramientas técnicas construidas con Angular, NestJS, Flutter y arquitecturas basadas en microservicios.',
    actions: [
      {
        label: 'Ver portfolio',
        href: '/dashboard/portfolio',
        variant: 'primary',
      },
      {
        label: 'Sobre mí',
        href: '/dashboard/about',
        variant: 'secondary',
      },
    ] as HomeAction[],
  };

  readonly heroHighlights = [
    '20+ años en sistemas e infraestructura',
    'Proyectos personales en Angular, NestJS y Flutter',
    'Microservicios, autenticación y arquitectura modular',
  ];

  readonly quickLinks: HomeQuickLink[] = [
    {
      title: 'Sobre mí',
      description:
        'Trayectoria en sistemas, redes, servidores y evolución hacia tecnologías modernas de desarrollo.',
      href: '/dashboard/about',
      chip: 'Perfil',
    },
    {
      title: 'Portfolio',
      description:
        'Proyectos personales de desarrollo web y móvil, con frontend, backend, APIs y arquitectura modular.',
      href: '/dashboard/portfolio',
      chip: 'Proyectos',
    },
    {
      title: 'Herramientas propias',
      description:
        'Servicios técnicos como cámaras, explorador de archivos y monitorización, mostrados de forma segura.',
      href: '/dashboard/herramientas',
      chip: 'Técnico',
    },
  ];

  readonly featuredProjects: HomeProject[] = [
    {
      title: 'La Dama del Cancho',
      alias: 'lddc',
      subtitle: 'Web de rutas de senderismo',
      description:
        'Mapas, perfiles de elevación, imágenes y fichas detalladas para consultar rutas de senderismo.',
      image: 'assets/images/webs/lddc-1.png',
      status: 'En producción',
      href: '/dashboard/portfolio',
    },
    {
      title: 'SALA 2',
      alias: 'sala2',
      subtitle: 'Plataforma web de cine y series',
      description:
        'Proyecto visual centrado en Angular, consumo de APIs externas y una base preparada para backend completo.',
      image: 'assets/images/webs/sala2-1.png',
      status: 'Demo',
      href: '/dashboard/portfolio',
    },
    {
      title: 'MeteoWeather',
      alias: 'meteo-weather',
      subtitle: 'Web de información meteorológica',
      description:
        'Aplicación web para consultar información meteorológica de forma clara, rápida y visual.',
      image: 'assets/images/webs/meteo-1.png',
      status: 'Demo',
      href: '/dashboard/portfolio',
    },
  ];

  readonly itExperience = {
    title: 'Experiencia IT',
    chip: 'Trayectoria técnica',
    intro:
      'Más de 20 años trabajando en entornos empresariales críticos, con experiencia en hardware, CPD, servidores, almacenamiento y networking multivendor. Actualmente complemento esa base técnica con proyectos propios de desarrollo web y arquitectura de servicios.',
    points: [
      '- Soporte e intervención en servidores IBM, Lenovo, HP, Dell, Fujitsu y Huawei.',
      '- Experiencia en almacenamiento con NetApp, PureStorage, IBM, HP y Teradata.',
      '- Trabajo en redes y comunicaciones con Cisco, Juniper, Fortinet, CheckPoint y F5.',
      '- Participación en sistemas críticos y servicios de soporte 24x7 a nivel nacional.',
    ],
  };

  readonly tools: HomeTool[] = [
    {
      title: 'Servicio de cámaras web',
      subtitle: 'Detección y acceso controlado',
      status: 'Acceso restringido',
      description:
        'Interfaz preparada para detección de dispositivos y visualización controlada en entorno privado.',
      href: '/dashboard/herramientas/camaras',
    },
    {
      title: 'Explorador de archivos remoto',
      subtitle: 'Navegación segura de directorios',
      status: 'Demo simulada',
      description:
        'Vista pública de una herramienta para navegar por carpetas y descargar archivos de forma controlada.',
      href: '/dashboard/herramientas/filesystem',
    },
    {
      title: 'Monitorización de host',
      subtitle: 'CPU, memoria y estado general',
      status: 'Demo simulada',
      description:
        'Panel visual orientado a la supervisión del sistema con datos simulados y enfoque técnico.',
      href: '/dashboard/herramientas/monitorizacion',
    },
  ];
  

  readonly stats = [
    { value: '20+', label: 'Años en IT' },
    { value: '4', label: 'Proyectos principales' },
    { value: '3', label: 'Herramientas técnicas' },
    { value: 'Full stack', label: 'Enfoque actual' },
  ];

  readonly stackIcons = [
    { stack: 'Javascript', icon: `<i class="devicon-javascript-plain colored" style="font-size:50px"></i>`, text: 'Lenguaje base de la web moderna, utilizado para crear lógica en frontend y backend.' },
    { stack: 'Html5', icon: `<i class="devicon-html5-plain colored" style="font-size:50px"></i>`, text: 'Estructura fundamental de cualquier aplicación web, define el contenido y la semántica.' },
    { stack: 'Css3', icon: `<i class="devicon-css3-plain colored" style="font-size:50px"></i>`, text: 'Lenguaje de estilos que permite diseñar interfaces modernas, responsive y atractivas.' },
    { stack: 'Angular', icon: `<i class="devicon-angularjs-plain colored" style="font-size:50px"></i>`, text: 'Framework frontend para construir aplicaciones web complejas, escalables y mantenibles.' },
    { stack: 'Typescript', icon: `<i class="devicon-typescript-plain colored" style="font-size:50px"></i>`, text: 'Superset de JavaScript que añade tipado estático para mejorar la calidad del código.' },
    { stack: 'NodeJS', icon: `<i class="devicon-nodejs-plain colored" style="font-size:50px"></i>`, text: 'Entorno de ejecución para JavaScript en el servidor, ideal para APIs y servicios backend.' },
    { stack: 'NestJS', icon: `<i class="devicon-nestjs-original colored" style="font-size:50px"></i>`, text: 'Framework backend basado en Node.js que facilita la creación de APIs robustas y modulares.' },
    { stack: 'Docker', icon: `<i class="devicon-docker-plain colored" style="font-size:50px"></i>`, text: 'Plataforma de contenedores que permite desplegar aplicaciones de forma consistente.' },
    { stack: 'Nginx', icon: `<i class="devicon-nginx-original colored" style="font-size:50px"></i>`, text: 'Servidor web y proxy inverso usado para gestionar tráfico, dominios y balanceo de carga.' },
    { stack: 'Git', icon: `<i class="devicon-git-plain colored" style="font-size:50px"></i>`, text: 'Sistema de control de versiones distribuido para gestionar cambios en el código.' },
    { stack: 'Github', icon: `<i class="devicon-github-original" style="font-size:50px;color:#fff"></i>`, text: 'Plataforma de desarrollo colaborativo basada en Git para alojar y versionar proyectos.' },
    { stack: 'Flutter', icon: `<i class="devicon-flutter-plain colored" style="font-size:50px"></i>`, text: 'Framework de Google para crear aplicaciones móviles multiplataforma con una sola base de código.' },
    { stack: 'Dart', icon: `<i class="devicon-dart-plain colored" style="font-size:50px"></i>`, text: 'Lenguaje de programación optimizado para interfaces, utilizado principalmente con Flutter.' },
    { stack: 'Postgresql', icon: `<i class="devicon-postgresql-plain colored" style="font-size:50px"></i>`, text: 'Base de datos relacional avanzada, potente y altamente fiable para aplicaciones complejas.' },
    { stack: 'Prisma', icon: `<i class="devicon-prisma-original" style="font-size:50px"></i>`, text: 'ORM moderno que simplifica el acceso a bases de datos con tipado y consultas seguras.' },
    { stack: 'Mongodb', icon: `<i class="devicon-mongodb-plain colored" style="font-size:50px"></i>`, text: 'Base de datos NoSQL orientada a documentos, flexible y escalable.' },
    { stack: 'Sqlite', icon: `<i class="devicon-sqlite-plain colored" style="font-size:50px"></i>`, text: 'Base de datos ligera embebida, ideal para aplicaciones móviles y proyectos pequeños.' },
    { stack: 'Npm', icon: `<i class="devicon-npm-original-wordmark colored" style="font-size:50px"></i>`, text: 'Gestor de paquetes para JavaScript, fundamental para instalar y gestionar dependencias.' },
    { stack: 'Yarn', icon: `<i class="devicon-yarn-original colored" style="font-size:50px"></i>`, text: 'Alternativa a npm centrada en rendimiento, consistencia y gestión eficiente de dependencias.' },
    { stack: 'Socketio', icon: `<i class="devicon-socketio-original" style="font-size:50px"></i>`, text: 'Librería que permite comunicación en tiempo real entre cliente y servidor mediante websockets.' },
    { stack: 'Python', icon: `<i class="devicon-python-plain" style="font-size:50px"></i>`, text: 'Lenguaje de programación versátil y potente, ideal para desarrollo backend, automatización, análisis de datos e inteligencia artificial.'  },
    { stack: 'Django', icon: `<i class="devicon-django-plain" style="font-size:50px"></i>`, text: 'Framework web de alto nivel para Python que permite crear aplicaciones seguras, escalables y rápidas con una arquitectura robusta.'  }
  ];


  readonly finalCta = {
    title: 'Explora mis proyectos, herramientas y trayectoria técnica',
    description:
      'La idea de esta web es reunir en un solo lugar tanto mi experiencia en sistemas como la evolución hacia proyectos propios de desarrollo.',
    actions: [
      {
        label: 'Ir a herramientas',
        href: '/dashboard/herramientas',
        variant: 'secondary',
      },
      {
        label: 'Ver portfolio',
        href: '/dashboard/portfolio',
        variant: 'primary',
      },
    ] as HomeAction[],
  };

  readonly visualBanners = {
    first: {
      image:
        '/assets/images/backgrounds/2.png',
      alt: 'Entorno tecnológico y trabajo en equipo',
      kicker: 'Trayectoria y evolución',
      title: 'De sistemas e infraestructura al desarrollo de proyectos propios',
      text:
        'Una base sólida en entornos IT reales que hoy se traduce en aplicaciones, servicios y herramientas construidas con tecnologías modernas.',
    },
    second: {
      image:
        '/assets/images/backgrounds/7.png',
      alt: 'Pantallas y entorno de desarrollo tecnológico',
      kicker: 'Tecnología aplicada',
      title: 'Frontend, backend y arquitectura conectados en un mismo espacio',
      text:
        'La idea de esta web es reunir experiencia técnica, proyectos personales y herramientas desarrolladas con un enfoque claro, visual y estructurado.',
    },
  };

  @ViewChild('heroBg') heroBg!: ElementRef<HTMLDivElement>;
  @ViewChild('heroLeft') heroLeft!: ElementRef<HTMLDivElement>;
  @ViewChild('heroRightUp') heroRightUp!: ElementRef<HTMLDivElement>;
  @ViewChild('heroRightDown') heroRightDown!: ElementRef<HTMLDivElement>;

  @ViewChild('statsSection') statsSection!: ElementRef<HTMLElement>;
  @ViewChildren('statCard') statCards!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('statValue') statValues!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('visualBannerContent') visualBannerContent!: ElementRef<HTMLDivElement>;
  @ViewChild('visualBannerGlow') visualBannerGlow!: ElementRef<HTMLDivElement>;
  @ViewChild('visualBannerRight') visualBannerRight!: ElementRef<HTMLElement>;
  @ViewChild('visualBannerImage') visualBannerImage!: ElementRef<HTMLElement>;

  @ViewChild('quickSection') quickSection!: ElementRef<HTMLElement>;
  @ViewChildren('quickCard') quickCards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('experienceSection') experienceSection!: ElementRef<HTMLElement>;
  @ViewChildren('experienceItem') experienceItems!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('projectsSection') projectsSection!: ElementRef<HTMLElement>;
  @ViewChildren('projectCard') projectCards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('visualBannerSecond') visualBannerSecond!: ElementRef<HTMLElement>;
  @ViewChild('visualBannerSecondImage') visualBannerSecondImage!: ElementRef<HTMLElement>;
  @ViewChild('visualBannerSecondOverlay') visualBannerSecondOverlay!: ElementRef<HTMLElement>;

  @ViewChild('toolsSection') toolsSection!: ElementRef<HTMLElement>;
  @ViewChildren('toolCard') toolCards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('introCard') introCard?: ElementRef<HTMLElement>;


  stackLoop: StackViewItem[] = [];
  safeStack: StackViewItem[] = [];
  activeStackText = '';
  private gsapContext?: gsap.Context;

  constructor(private renderer: Renderer2, private sanitizer: DomSanitizer){}

  ngOnInit(): void {

    this.safeStack = this.stackIcons.map((item) => ({
      stack: item.stack,
      icon: this.sanitizer.bypassSecurityTrustHtml(item.icon),
      text: item.text,
    }));

  }

  ngAfterViewInit(): void {

    gsap.registerPlugin(ScrollTrigger);

    const isMobile = window.matchMedia('(max-width: 720px)').matches;

    this.renderer.addClass(document.body, 'no-scroll');

    this.gsapContext = gsap.context(() => {
      this.animateHeroEntrance();
      this.initHeroParallax();
      if (!isMobile) this.initHeroExitOnScroll();
      this.initStatsScrollAnimation();
      this.initVisualBannerFloating();
      this.initVisualBannerGlow();
      this.initVisualBannerImageParallax();
      this.initQuickSectionAnimations();
      this.initQuickCardSpotlights();
      this.initExperienceAnimations();
      this.initProjectsAnimations();
      this.initVisualBannerSecondParallax();
      this.initToolsAnimations();
      this.initToolsCardSpotlights();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  trackByText(_index: number, item: string): string {
    return item;
  }

  trackByPoint(_index: number, item: string): string {
    return item;
  }

  trackByTitle(
    _index: number,
    item: HomeQuickLink | HomeProject | HomeTool
  ): string {
    return item.title;
  }

  private isTabletLayout(): boolean {
    return window.matchMedia('(max-width: 1100px)').matches;
  }

  private getHeroAnimationConfig() {
    const isTablet = this.isTabletLayout();

    return {
      left: isTablet
        ? { hidden: { y: -320, x: 0 }, exit: { y: -320, x: 0 } } // arriba -> abajo
        : { hidden: { x: -320, y: 0 }, exit: { x: -320, y: 0 } }, // izquierda -> centro

      rightUp: isTablet
        ? { hidden: { x: -320, y: 0 }, exit: { x: -320, y: 0 } } // izquierda -> derecha
        : { hidden: { y: -320, x: 0 }, exit: { y: -320, x: 0 } }, // arriba -> centro

      rightDown: isTablet
        ? { hidden: { x: 320, y: 0 }, exit: { x: 320, y: 0 } } // derecha -> izquierda
        : { hidden: { y: 320, x: 0 }, exit: { y: 320, x: 0 } }, // abajo -> centro
    };
  }

  private prepareHeroInitialPositions(): void {
    const config = this.getHeroAnimationConfig();

    gsap.set(this.heroLeft.nativeElement, {
      ...config.left.hidden,
      opacity: 0,
    });

    gsap.set(this.heroRightUp.nativeElement, {
      ...config.rightUp.hidden,
      opacity: 0,
    });

    gsap.set(this.heroRightDown.nativeElement, {
      ...config.rightDown.hidden,
      opacity: 0,
    });
  }

  private initHeroParallax(): void {
    gsap.fromTo(
      this.heroBg.nativeElement,
      {
        y: -90,
        scale: 1.18,
      },
      {
        y: 140,
        scale: 1.18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.home-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  private animateHeroEntrance(): void {
    this.prepareHeroInitialPositions();
    const isMobile = window.matchMedia('(max-width: 720px)').matches;

    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        this.renderer.removeClass(document.body, 'no-scroll');

        this.initHeroParallax();
        if (!isMobile) this.initHeroExitOnScroll();
      },
    });

    tl.to(this.heroLeft.nativeElement, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power4.out',
    })
      .to(
        this.heroRightUp.nativeElement,
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.55'
      )
      .to(
        this.heroRightDown.nativeElement,
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.6'
      );
  }

  private initHeroExitOnScroll(): void {
    const config = this.getHeroAnimationConfig();

    gsap
      .timeline({
        scrollTrigger: {
          trigger: '.home-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      .to(
        this.heroLeft.nativeElement,
        {
          ...config.left.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      )
      .to(
        this.heroRightUp.nativeElement,
        {
          ...config.rightUp.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      )
      .to(
        this.heroRightDown.nativeElement,
        {
          ...config.rightDown.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      );
  }

  private initStatsScrollAnimation(): void {
    const section = this.statsSection.nativeElement;
    const cards = this.statCards.toArray().map((item) => item.nativeElement);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      gsap.set(cards, {
        opacity: 0,
        y: 120,
        scale: 0.85,
        rotateX: 18,
        filter: 'blur(14px)',
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 40px',
          end: `+=${cards.length * 900}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      })
      .to(section, {
        '--stats-glow-opacity': 1,
        duration: 0.4,
      })
      .to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        filter: 'blur(0px)',
        stagger: 0.8,
        ease: 'power3.out',
        duration: 1.2,
      });

      return () => {};
    });

    mm.add('(min-width: 769px && max-height: 900px)', () => {
      gsap.set(cards, {
        opacity: 0,
        y: 120,
        scale: 0.85,
        rotateX: 18,
        filter: 'blur(14px)',
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${cards.length * 900}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      })
      .to(section, {
        '--stats-glow-opacity': 1,
        duration: 0.4,
      })
      .to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        filter: 'blur(0px)',
        stagger: 0.8,
        ease: 'power3.out',
        duration: 1.2,
      });

      return () => {};
    });

    mm.add('(max-width: 768px)', () => {
      cards.forEach((card, index) => {
        gsap.set(card, {
          opacity: 0,
          x: index % 2 === 0 ? -140 : 140,
          y: 24,
          scale: 0.9,
          filter: 'blur(12px)',
        });
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 40px',
          end: `+=${cards.length * 360}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      })
      .to(section, {
        '--stats-glow-opacity': 1,
        duration: 0.25,
      })
      .to(cards, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        stagger: 0.75,
        ease: 'power3.out',
        duration: 1,
      });

      return () => {};
    });
  }

  private initVisualBannerFloating(): void {
    // ❌ NO ejecutar en móvil / dispositivos táctiles
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;

    const el = this.visualBannerContent?.nativeElement;
    if (!el) return;

    el.addEventListener('mousemove', (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();

      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      gsap.to(el, {
        rotationY: x * 6,
        rotationX: -y * 6,
        transformPerspective: 800,
        transformOrigin: 'center',
        duration: 0.4,
        ease: 'power2.out'
      });
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.6,
        ease: 'power3.out'
      });
    });
  }

  private initVisualBannerGlow(): void {
    gsap.to(this.visualBannerGlow.nativeElement, {
      rotation: 360,
      duration: 14,
      ease: 'none',
      repeat: -1,

    });
  }

  private initVisualBannerImageParallax(): void {
    const right = this.visualBannerRight?.nativeElement;
    const image = this.visualBannerImage?.nativeElement;

    if (!right || !image) return;

    gsap.fromTo(
      image,
      {
        yPercent: -26,
        scale: 1.0,
      },
      {
        yPercent: 50,
        scale: 1.0,
        ease: 'none',
        scrollTrigger: {
          trigger: right,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  private initQuickSectionAnimations(): void {
    const cards = this.quickCards.map(card => card.nativeElement);

    gsap.fromTo(
      cards,
      {
        y: 55,
        opacity: 0,
        scale: 0.96,
        //filter: 'blur(10px)',
      },
      {
        scrollTrigger: {
          trigger: this.quickSection.nativeElement,
          start: 'top 88%',
          once: true,
        },
        y: 0,
        opacity: 1,
        scale: 1,
        //filter: 'blur(0px)',
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.07,
        clearProps: 'transform,opacity,filter',
      }
    );
  }

  private initQuickCardSpotlights(): void {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;

    const cards = this.quickCards.map(card => card.nativeElement);

    cards.forEach((card) => {
      card.addEventListener('mousemove', (event: MouseEvent) => {
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        card.style.setProperty('--spotlight-x', `${x}px`);
        card.style.setProperty('--spotlight-y', `${y}px`);
      });

    });
  }

  private initExperienceAnimations(): void {
    const items = this.experienceItems.map(item => item.nativeElement);

    gsap.fromTo(
      items,
      {
        x: 70,
        opacity: 0,
        filter: 'blur(10px)',
      },
      {
        scrollTrigger: {
          trigger: this.experienceSection.nativeElement,
          start: 'top 88%',
          once: true,
        },
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity,filter',
      }
    );
  }

  private initProjectsAnimations(): void {
    const cards = this.projectCards.map(card => card.nativeElement);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      gsap.fromTo(
        cards,
        {
          y: 180,
          opacity: 0,
          scale: 0.82,
          rotateX: 28,
          rotateY: -10,
          z: -220,
          filter: 'blur(18px)',
          transformOrigin: 'center bottom',
        },
        {
          scrollTrigger: {
            trigger: this.projectsSection.nativeElement,
            start: 'top 82%',
            once: true,
          },
          y: 0,
          opacity: 1,
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          z: 0,
          filter: 'blur(0px)',
          duration: 1.15,
          ease: 'expo.out',
          stagger: {
            each: 0.14,
            from: 'center',
          },
          clearProps: 'transform,opacity,filter',
        }
      );
    });

    mm.add('(max-width: 768px)', () => {
      gsap.fromTo(
        cards,
        {
          y: 90,
          opacity: 0,
          scale: 0.94,
          filter: 'blur(10px)',
        },
        {
          scrollTrigger: {
            trigger: this.projectsSection.nativeElement,
            start: 'top 88%',
            once: true,
          },
          y: 0,
          opacity: 1,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform,opacity,filter',
        }
      );
    });
  }

  private initVisualBannerSecondParallax(): void {
    const section = this.visualBannerSecond.nativeElement;
    const image = this.visualBannerSecondImage.nativeElement;
    const overlay = this.visualBannerSecondOverlay.nativeElement;

    const titleWords = this.splitTextIntoWords(
      overlay.querySelector('h2') as HTMLElement
    );

    const paragraphWords = this.splitTextIntoWords(
      overlay.querySelector('p') as HTMLElement
    );

    const words = [...titleWords, ...paragraphWords];

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      gsap.fromTo(
        image,
        {
          yPercent: -18,
          scale: 1.22,
        },
        {
          yPercent: 14,
          scale: 1.04,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.6,
          },
        }
      );

      gsap.fromTo(
        overlay,
        {
          y: 160,
          scale: 0.86,
          opacity: 0.18,
          filter: 'blur(34px)',
        },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 40%',
            scrub: 2,
          },
        }
      );

      gsap.fromTo(
        words,
        {
          y: 26,
          opacity: 0,
          filter: 'blur(16px)',
        },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          ease: 'none',
          stagger: {
            each: 0.035,
            from: 'start',
          },
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 40%',
            scrub: 2,
          },
        }
      );

    });

    mm.add('(max-width: 768px)', () => {
      gsap.fromTo(
        overlay,
        {
          y: 80,
          scale: 0.94,
          opacity: 0.35,
          filter: 'blur(18px)',
        },
        {
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            once: true,
          },
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        }
      );

      gsap.fromTo(
        words,
        {
          y: 18,
          opacity: 0,
          filter: 'blur(10px)',
        },
        {
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            once: true,
          },
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.025,
          clearProps: 'transform,opacity,filter',
        }
      );

    });
  }

  private splitTextIntoWords(element: HTMLElement): HTMLElement[] {
    if (element.dataset['split'] === 'true') {
      return Array.from(element.querySelectorAll<HTMLElement>('.home-visual-banner-2__word'));
    }

    const text = element.textContent?.trim() ?? '';
    element.textContent = '';
    element.dataset['split'] = 'true';

    const words: HTMLElement[] = [];

    text.split(' ').forEach((word, index, array) => {
      const span = document.createElement('span');
      span.className = 'home-visual-banner-2__word';
      span.textContent = word;

      element.appendChild(span);
      words.push(span);

      if (index < array.length - 1) {
        element.appendChild(document.createTextNode(' '));
      }
    });

    return words;
  }

  private initToolsAnimations(): void {
    const section = this.toolsSection.nativeElement;
    const cards = this.toolCards.map(card => card.nativeElement);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      gsap.set(cards, {
        opacity: 0,
        y: 130,
        rotateX: 24,
        scale: 0.86,
        clipPath: 'inset(45% 0% 45% 0% round 30px)',
        filter: 'blur(18px)',
        transformOrigin: 'center bottom',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          end: 'bottom 25%',
          scrub: 1.8,
        },
      });

      // ENTRADA
      tl.to(cards, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        rotateZ: 0,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 30px)',
        filter: 'blur(0px)',
        ease: 'power3.out',
        stagger: {
          each: 0.08,
          from: 'center',
        },
        duration: 0.35,
      });

      // PAUSA VISUAL
      tl.to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.3,
      });

      // SALIDA SUAVE
      tl.to(cards, {
        opacity: 0,
        y: (index) => index % 2 === 0 ? -120 : 120,
        x: (index) => index === 0 ? -70 : index === 2 ? 70 : 0,
        rotateZ: (index) => index === 0 ? -4 : index === 2 ? 4 : 0,
        scale: 0.9,
        filter: 'blur(16px)',
        ease: 'power2.inOut',
        stagger: {
          each: 0.06,
          from: 'edges',
        },
        duration: 0.35,
      });
    });

    mm.add('(max-width: 768px)', () => {
      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 80,
          scale: 0.94,
          filter: 'blur(12px)',
        },
        {
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            once: true,
          },
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform,opacity,filter',
        }
      );
    });
  }

  private initToolsCardSpotlights(): void {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;

    const cards = this.toolCards.map(card => card.nativeElement);

    cards.forEach((card) => {
      card.addEventListener('mousemove', (event: MouseEvent) => {
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        card.style.setProperty('--spotlight-x', `${x}px`);
        card.style.setProperty('--spotlight-y', `${y}px`);
      });
    });
  }

  trackByStack(index: number, item: StackViewItem): string {
    return `${item.stack}-${index}`;
  }

  setActiveStackText(text: string): void {
    this.activeStackText = '';

    setTimeout(() => {
      this.activeStackText = text;
    }, 0);
  }

  clearActiveStackText(): void {
    this.activeStackText = '';
  }

}