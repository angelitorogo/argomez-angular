import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  Renderer2,
} from '@angular/core';
import { LogsService } from '../../../shared/services/logs.service';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

type AboutSkill = {
  label: string;
  level: number;
};

type AboutCounter = {
  label: string;
  value: number;
  suffix: string;
};

type AboutTimelineItem = {
  period: string;
  title: string;
  description: string;
};

type AboutTech = {
  name: string;
};

type AboutBrand = {
  name: string;
  image: string;
};

type AboutBadge = {
  title: string;
  subtitle: string;
  image: string;
  href: string;
};

type AboutAction = {
  label: string;
  href?: string;
  link?: string;
  download?: string;
  variant: 'primary' | 'secondary';
  external: boolean;
};

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent implements AfterViewInit, OnDestroy, OnInit {
  @ViewChildren('skillFill') skillFills!: QueryList<ElementRef<HTMLDivElement>>;
  @ViewChildren('counterValue')
  counterValues!: QueryList<ElementRef<HTMLSpanElement>>;

  @ViewChild('aboutHero') aboutHero!: ElementRef<HTMLElement>;
  @ViewChild('aboutHeroBg') aboutHeroBg!: ElementRef<HTMLElement>;
  @ViewChild('aboutHeroLeft') aboutHeroLeft!: ElementRef<HTMLElement>;
  @ViewChild('aboutHeroRightUp') aboutHeroRightUp!: ElementRef<HTMLElement>;
  @ViewChild('aboutHeroRightDown') aboutHeroRightDown!: ElementRef<HTMLElement>;

  @ViewChild('aboutStatsSection') aboutStatsSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutStatsHeader') aboutStatsHeader!: ElementRef<HTMLElement>;
  @ViewChild('aboutStatsGlow') aboutStatsGlow!: ElementRef<HTMLElement>;
  @ViewChildren('aboutStatCard') aboutStatCards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('aboutStorySection') aboutStorySection!: ElementRef<HTMLElement>;
  @ViewChild('aboutStoryHeader') aboutStoryHeader!: ElementRef<HTMLElement>;
  @ViewChild('aboutStoryPanel') aboutStoryPanel!: ElementRef<HTMLElement>;
  @ViewChildren('aboutStoryJob') aboutStoryJobs!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('aboutTimelineSection') aboutTimelineSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutTimelineHeader') aboutTimelineHeader!: ElementRef<HTMLElement>;
  @ViewChild('aboutTimelineLine') aboutTimelineLine!: ElementRef<HTMLElement>;
  @ViewChildren('aboutTimelineItem') aboutTimelineItems!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('aboutSkillsSection') aboutSkillsSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutSkillsHeader') aboutSkillsHeader!: ElementRef<HTMLElement>;
  @ViewChild('aboutSkillsRadar') aboutSkillsRadar!: ElementRef<HTMLElement>;
  @ViewChildren('aboutSkillItem') aboutSkillItems!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('skillPercent') skillPercents!: QueryList<ElementRef<HTMLSpanElement>>;

  @ViewChild('aboutBadgesSection') aboutBadgesSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutBadgesHeader') aboutBadgesHeader!: ElementRef<HTMLElement>;
  @ViewChildren('aboutBadgeCard') aboutBadgeCards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChild('aboutTechSection') aboutTechSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutTechHeader') aboutTechHeader!: ElementRef<HTMLElement>;
  @ViewChildren('aboutTechItem') aboutTechItems!: QueryList<ElementRef<HTMLElement>>;

  animated = false;
  countersAnimated = false;
  private observer?: IntersectionObserver;
  private counterIntervals: number[] = [];
  private gsapContext?: gsap.Context;

  readonly hero = {
    kicker: 'Perfil profesional',
    title: 'Sobre mí',
    intro:
      'Especialista IT con más de 20 años de experiencia en entornos empresariales críticos. Experto en hardware, CPD, servidores y networking, con intervención directa en sistemas enterprise multivendor y soporte 24x7. Actualmente en evolución hacia desarrollo moderno (Angular, Node.js, microservicios) aplicado en proyectos propios.',
    image:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
    actions: [
      {
        label: 'Descargar CV',
        href: 'assets/files/CV_Angel_Rodriguez.pdf',
        variant: 'primary',
        external: true,
        download: 'CV_Angel_Rodriguez.pdf',
      },
      {
        label: 'Ver portfolio',
        link: '/dashboard/portfolio',
        variant: 'secondary',
        external: false,
      },
    ] as AboutAction[],
  };

  readonly counters: AboutCounter[] = [
    { label: 'Años de experiencia', value: 20, suffix: '+' },
    { label: 'Fabricantes y plataformas', value: 12, suffix: '+' },
    { label: 'Tecnologías y stacks', value: 20, suffix: '+' },
    { label: 'Cobertura de soporte', value: 24, suffix: 'x7' },
  ];

  readonly story = {
    title: 'Mi trayectoria',
    chip: 'CV digital resumido',
    blocks: [
      {
        title: 'IBM S.A. (2003 - Actualidad)',
        subtitle: 'Técnico informático',
        lines: [
          'Mantenimiento, instalación y soporte de entornos Microsoft y microinformática.',
          'Configuración de equipos, periféricos y TPVs en entornos empresariales.',
          'Intervención en servidores IBM, Lenovo, HP, Dell, Fujitsu y Huawei.',
          'Diagnóstico y resolución en almacenamiento: NetApp, PureStorage, IBM, HP, Lenovo y Teradata.',
          'Networking: Cisco, Juniper, Fortinet, CheckPoint y F5.',
          'Trabajo en CPDs, sistemas críticos y guardias 24x7 a nivel nacional.',
        ],
      },
      {
        title: 'Carrefour España (2002)',
        subtitle: 'Comercial tecnología',
        lines: [
          'Venta y asesoramiento en equipos informáticos y electrónica de consumo.',
          'Atención postventa y soporte al cliente en productos tecnológicos.',
        ],
      },
    ],
  };

  readonly skills: AboutSkill[] = [
    { label: 'Infraestructura & Sistemas enterprise', level: 96 },
    { label: 'Hardware avanzado & CPD', level: 95 },
    { label: 'Networking (Cisco, Fortinet, etc.)', level: 90 },
    { label: 'Almacenamiento (NetApp, PureStorage...)', level: 92 },
    { label: 'Diagnóstico & resolución de incidencias', level: 97 },
    { label: 'Desarrollo (Angular, Node, Django)', level: 75 },
  ];

  readonly timeline: AboutTimelineItem[] = [
    {
      period: '2003 — Actualidad',
      title: 'IBM S.A. — Técnico informático',
      description:
        'Más de 20 años trabajando en entornos empresariales críticos, soporte hardware, CPD, servidores y sistemas de almacenamiento multivendor.',
    },
    {
      period: 'Infraestructura & CPD',
      title: 'Servidores y almacenamiento enterprise',
      description:
        'Experiencia con IBM, Lenovo, HP, Dell, Fujitsu, Huawei, Solaris y HP-UX, además de cabinas NetApp, PureStorage, IBM, HP y Teradata.',
    },
    {
      period: 'Networking',
      title: 'Redes y comunicaciones',
      description:
        'Cisco, Juniper, Fortinet, CheckPoint y F5. Routers, switches, firewalls y balanceadores. Certificación Cisco CCT en activo.',
    },
    {
      period: 'Actualidad',
      title: 'Desarrollo de aplicaciones (nivel personal)',
      description:
        'Desarrollo de aplicaciones modernas con Angular, Node.js, NestJS, Django y Flutter. Arquitecturas basadas en microservicios con NATS.',
    },
  ];

  readonly badges: AboutBadge[] = [
    {
      title: 'CCT Certified',
      subtitle: 'Cisco Certified Technician',
      image: 'assets/images/badges/9.png',
      href: 'https://www.credly.com/badges/2efe5b8a-e658-45a1-8bab-d9279d8f505f/public_url'
    },
    {
      title: 'Multivendor Specialist',
      subtitle: 'Dell / HP / Sun / Oracle',
      image: 'assets/images/badges/11.png',
      href: 'https://www.credly.com/badges/f6d027af-f2f5-4d27-9e8f-e56022f0b3a0/public_url'
    },
    {
      title: 'Enterprise Hardware',
      subtitle: 'IBM / Lenovo',
      image: 'assets/images/badges/10.png',
      href:'https://www.credly.com/badges/c3f87d29-6c29-43e8-a6bf-d7a3e687bfe8/public_url'
    },
    {
      title: 'Teradata Storage Specialist',
      subtitle: 'Teradata',
      image: 'assets/images/badges/12.png',
      href:'https://www.credly.com/badges/54677dc8-231b-4458-a2e7-9e671a23492c/public_url'
    },
    {
      title: 'Purestorage Storage Specialist',
      subtitle: 'Purestorage',
      image: 'assets/images/badges/13.png',
      href:'https://www.credly.com/badges/113a18ad-e84b-4d44-b6f8-bb4c85a30dc8/public_url'
    },
    {
      title: 'Hardware Storages Specialist ',
      subtitle: 'IBM / Lenovo',
      image: 'assets/images/badges/14.png',
      href:'https://www.credly.com/badges/1e43b7e4-8425-48ab-8b72-2784869bcc98/public_url'
    },
  ];

  readonly brands: AboutBrand[] = [
    {
      name: 'IBM',
      image: 'assets/images/logos/1.png',
    },
    {
      name: 'Cisco',
      image: 'assets/images/logos/2.svg',
    },
    {
      name: 'Lenovo',
      image: 'assets/images/logos/3.png',
    },
    {
      name: 'HP',
      image: 'assets/images/logos/4.png',
    },
    {
      name: 'Dell',
      image: 'assets/images/logos/5.png',
    },
    {
      name: 'NetApp',
      image: 'assets/images/logos/6.png',
    },
    {
      name: 'PureStorage',
      image: 'assets/images/logos/7.png',
    },
    {
      name: 'Fortinet',
      image: 'assets/images/logos/8.png',
    },
  ];

  readonly techs: AboutTech[] = [
    { name: 'Javascript' },
    { name: 'Html5' },
    { name: 'Css3' },
    { name: 'Angular' },
    { name: 'Typescript' },
    { name: 'NodeJS' },
    { name: 'NestJS' },
    { name: 'Docker' },
    { name: 'Nginx' },
    { name: 'Git' },
    { name: 'Github' },
    { name: 'Flutter' },
    { name: 'Dart' },
    { name: 'Postgresql' },
    { name: 'Prisma' },
    { name: 'Sqlite' },
    { name: 'Npm' },
    { name: 'Yarn' },
    { name: 'Socketio' },
    { name: 'Python' },
    { name: 'Django' },
  ];

  readonly specialization = {
    title: 'Especialización técnica',
    chip: 'Nivel estimado',
  };

  readonly technologiesSection = {
    title: 'Tecnologías',
    chip: 'Stack habitual',
  };

  readonly brandsSection = {
    title: 'Tecnologías y fabricantes con los que he trabajado',
    chip: 'Entornos reales de trabajo',
  };

  readonly badgesSection = {
    title: 'Certificaciones y badges',
    chip: 'Credenciales técnicas',
  };

  constructor(
    private readonly logsService: LogsService,
    private readonly renderer: Renderer2,
  ) {}

  ngOnInit(): void {
    this.logsService.logEvent('dashboard.about', 'sobre-mi', {
      module: 'dashboard',
      message: 'El usuario ha navegado a about',
      entityType: 'sobre-mi',
      entityId: 'dashboard/about',
      metadata: {
        source: 'dashboard.about',
      },
    });
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.renderer.addClass(document.body, 'no-scroll');

    this.gsapContext = gsap.context(() => {
      this.animateHeroEntrance();
      this.initAboutStatsAnimations();
      this.initAboutStoryAnimations();
      this.initAboutTimelineScrollAnimation();
      this.initAboutSkillsAnimations();
      this.initAboutBadgesAnimations();
      this.initAboutTechAnimations();
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.counterIntervals.forEach((id) => window.clearInterval(id));
    this.gsapContext?.revert();
    this.renderer.removeClass(document.body, 'no-scroll');
  }

  trackByLabel(_index: number, item: AboutSkill | AboutCounter): string {
    return item.label;
  }

  trackByName(_index: number, item: AboutTech | AboutBrand): string {
    return item.name;
  }

  trackByTitle(_index: number, item: AboutTimelineItem | AboutBadge): string {
    return item.title;
  }

  private animateSkills(): void {
    this.skillFills.forEach((fillRef, index) => {
      const fill = fillRef.nativeElement;
      const value = this.skills[index]?.level ?? 0;

      gsap.to(fill, {
        width: `${value}%`,
        duration: 1.35,
        ease: 'power4.out',
        delay: index * 0.08,
      });
    });
  }

  private animateCounters(): void {
    this.counterValues.forEach((counterRef, index) => {
      const element = counterRef.nativeElement;
      const target = this.counters[index]?.value ?? 0;
      const duration = 1400;
      const stepTime = 24;
      const steps = Math.max(1, Math.floor(duration / stepTime));
      const increment = target / steps;
      let current = 0;

      const intervalId = window.setInterval(() => {
        current += increment;

        if (current >= target) {
          current = target;
          element.textContent = `${target}`;
          window.clearInterval(intervalId);
          return;
        }

        element.textContent = `${Math.floor(current)}`;
      }, stepTime);

      this.counterIntervals.push(intervalId);
    });
  }

  downloadCv() {

    this.logsService.logEvent('frontend.about.downloadCv', 'downloadCV', {
      module: 'dashboard',
      message: 'El usuario ha descargado el CV',
      entityType: 'document',
      entityId: 'CV_Angel_Rodriguez.pdf',
      metadata: {
        source: 'dashboard.component.downloadCv',
      },
    });

  }

  private initAboutSkillsAnimations(): void {
    const section = this.aboutSkillsSection?.nativeElement;
    const header = this.aboutSkillsHeader?.nativeElement;
    const radar = this.aboutSkillsRadar?.nativeElement;
    const items = this.aboutSkillItems.toArray().map((item) => item.nativeElement);
    const fills = this.skillFills.toArray().map((item) => item.nativeElement);
    const percents = this.skillPercents.toArray().map((item) => item.nativeElement);
    const scan = radar?.querySelector('.about-skills-radar__scan');

    if (!section || !header || !radar || !items.length || !fills.length || !scan) return;

    gsap.set(header, {
      opacity: 0,
      y: 70,
      filter: 'blur(12px)',
    });

    gsap.set(radar, {
      opacity: 0,
      x: -120,
      scale: 0.92,
      filter: 'blur(14px)',
    });

    gsap.set(items, {
      opacity: 0,
      x: 110,
      y: 28,
      scale: 0.94,
      filter: 'blur(12px)',
    });

    gsap.set(fills, {
      width: '0%',
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        end: 'center 45%',
        scrub: 1.05,
        onEnter: () => this.startSkillsOnce(),
      },
    });

    tl.to(section, {
      '--skills-glow-opacity': 1,
      duration: 0.3,
    })
      .to(
        header,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power4.out',
          duration: 0.8,
        },
        0
      )
      .to(
        radar,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          filter: 'blur(0px)',
          ease: 'power4.out',
          duration: 1,
        },
        0.15
      )
      .to(
        items,
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          stagger: 0.12,
          ease: 'power4.out',
          duration: 0.9,
        },
        0.35
      );

    gsap.to(scan, {
      rotate: 360,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      },
    });

    gsap.to(radar, {
      y: -28,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.4,
      },
    });
  }

  private startSkillsOnce(): void {
    if (this.animated) return;

    this.animated = true;
    this.animateSkills();

    this.skillPercents.forEach((percentRef, index) => {
      const element = percentRef.nativeElement;
      const target = this.skills[index]?.level ?? 0;

      gsap.fromTo(
        element,
        { innerText: 0 },
        {
          innerText: target,
          duration: 1.3,
          ease: 'power3.out',
          snap: { innerText: 1 },
        }
      );
    });
  }

  private isAboutTabletLayout(): boolean {
    return window.matchMedia('(max-width: 1100px)').matches;
  }

  private isAboutMobileLayout(): boolean {
    return window.matchMedia('(max-width: 720px)').matches;
  }

  private getAboutHeroAnimationConfig() {
    const isTablet = this.isAboutTabletLayout();

    return {
      left: isTablet
        ? { hidden: { y: -320, x: 0 }, exit: { y: -320, x: 0 } }
        : { hidden: { x: -320, y: 0 }, exit: { x: -320, y: 0 } },

      rightUp: isTablet
        ? { hidden: { x: -320, y: 0 }, exit: { x: -320, y: 0 } }
        : { hidden: { y: -320, x: 0 }, exit: { y: -320, x: 0 } },

      rightDown: isTablet
        ? { hidden: { x: 320, y: 0 }, exit: { x: 320, y: 0 } }
        : { hidden: { y: 320, x: 0 }, exit: { y: 320, x: 0 } },
    };
  }

  private prepareAboutHeroInitialPositions(): void {
    const config = this.getAboutHeroAnimationConfig();

    gsap.set(this.aboutHeroLeft.nativeElement, {
      ...config.left.hidden,
      opacity: 0,
    });

    gsap.set(this.aboutHeroRightUp.nativeElement, {
      ...config.rightUp.hidden,
      opacity: 0,
    });

    gsap.set(this.aboutHeroRightDown.nativeElement, {
      ...config.rightDown.hidden,
      opacity: 0,
    });
  }

  private initAboutHeroParallax(): void {
    gsap.fromTo(
      this.aboutHeroBg.nativeElement,
      {
        y: -90,
        scale: 1.18,
      },
      {
        y: 140,
        scale: 1.18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.about-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  private animateHeroEntrance(): void {
    this.prepareAboutHeroInitialPositions();

    const isMobile = this.isAboutMobileLayout();

    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        this.renderer.removeClass(document.body, 'no-scroll');

        this.initAboutHeroParallax();

        if (!isMobile) {
          this.initAboutHeroExitOnScroll();
        }
      },
    });

    tl.to(this.aboutHeroLeft.nativeElement, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power4.out',
    })
      .to(
        this.aboutHeroRightUp.nativeElement,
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
        this.aboutHeroRightDown.nativeElement,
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

  private initAboutHeroExitOnScroll(): void {
    const config = this.getAboutHeroAnimationConfig();

    gsap
      .timeline({
        scrollTrigger: {
          trigger: '.about-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      .to(
        this.aboutHeroLeft.nativeElement,
        {
          ...config.left.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      )
      .to(
        this.aboutHeroRightUp.nativeElement,
        {
          ...config.rightUp.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      )
      .to(
        this.aboutHeroRightDown.nativeElement,
        {
          ...config.rightDown.exit,
          opacity: 0,
          ease: 'none',
        },
        0
      );
  }

  private initAboutStatsAnimations(): void {
    const section = this.aboutStatsSection?.nativeElement;
    const header = this.aboutStatsHeader?.nativeElement;
    const glow = this.aboutStatsGlow?.nativeElement;
    const cards = this.aboutStatCards.map((item) => item.nativeElement);

    if (!section || !header || !glow || !cards.length) return;

    gsap.set(header, {
      opacity: 0,
      y: 80,
      filter: 'blur(12px)',
    });

    gsap.set(cards, {
      opacity: 0,
      y: 120,
      scale: 0.88,
      filter: 'blur(14px)',
    });

    gsap.set(glow, {
      opacity: 0,
      scale: 0.75,
      xPercent: -50,
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        end: 'center 45%',
        scrub: 1.15,
        onEnter: () => this.startCountersOnce(),
      },
    });

    tl.to(header, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      ease: 'power4.out',
    })
      .to(
        glow,
        {
          opacity: 0.95,
          scale: 1,
          ease: 'power3.out',
        },
        '-=0.45'
      )
      .to(
        cards,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          stagger: {
            each: 0.11,
            from: 'center',
          },
          ease: 'power4.out',
        },
        '-=0.28'
      );

    gsap.to(glow, {
      x: 90,
      y: -35,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.4,
      },
    });

    cards.forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * -10;

        gsap.to(card, {
          rotateY: x,
          rotateX: y,
          duration: 0.35,
          ease: 'power2.out',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.45,
          ease: 'power2.out',
        });
      });
    });
  }

  private startCountersOnce(): void {
    if (this.countersAnimated) return;

    this.countersAnimated = true;
    this.animateCounters();
  }

  private initAboutStoryAnimations(): void {
    const section = this.aboutStorySection?.nativeElement;
    const header = this.aboutStoryHeader?.nativeElement;
    const panel = this.aboutStoryPanel?.nativeElement;
    const jobs = this.aboutStoryJobs.map((item) => item.nativeElement);
    const line = section?.querySelector('.about-story-timeline__line');
    const scan = section?.querySelector('.about-story-panel__scan');

    if (!section || !header || !panel || !jobs.length || !line || !scan) return;

    gsap.set(header, {
      opacity: 0,
      y: 70,
      filter: 'blur(12px)',
    });

    gsap.set(panel, {
      opacity: 0,
      x: -120,
      scale: 0.94,
      filter: 'blur(14px)',
    });

    gsap.set(jobs, {
      opacity: 0,
      x: 120,
      y: 60,
      filter: 'blur(12px)',
    });

    gsap.set(line, {
      scaleY: 0,
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        end: 'center 45%',
        scrub: 1.1,
      },
    });

    tl.to(header, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      ease: 'power4.out',
    })
      .to(
        panel,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          filter: 'blur(0px)',
          ease: 'power4.out',
        },
        '-=0.35'
      )
      .to(
        line,
        {
          scaleY: 1,
          ease: 'power2.out',
        },
        '-=0.25'
      )
      .to(
        jobs,
        {
          opacity: 1,
          x: 0,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.18,
          ease: 'power4.out',
        },
        '-=0.25'
      );

    gsap.to(scan, {
      yPercent: 240,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      },
    });

    jobs.forEach((job) => {
      job.addEventListener('mousemove', (event) => {
        const rect = job.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;

        gsap.to(job, {
          rotateY: x,
          rotateX: y,
          duration: 0.35,
          ease: 'power2.out',
        });
      });

      job.addEventListener('mouseleave', () => {
        gsap.to(job, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.45,
          ease: 'power2.out',
        });
      });
    });
  }

  private initAboutTimelineScrollAnimation(): void {
    const section = this.aboutTimelineSection?.nativeElement;
    const header = this.aboutTimelineHeader?.nativeElement;
    const line = this.aboutTimelineLine?.nativeElement;
    const items = this.aboutTimelineItems.toArray().map((item) => item.nativeElement);

    if (!section || !header || !items.length) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      /*
      gsap.set(header, {
        opacity: 0,
        y: 0,
        filter: 'blur(8px)',
      });
      */

      gsap.set(line, {
        scaleX: 0,
        opacity: 0,
      });

      gsap.set(items, {
        opacity: 0,
        y: 140,
        scale: 0.84,
        rotateX: 18,
        filter: 'blur(14px)',
        transformOrigin: 'center bottom',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${items.length * 850}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        }
      });

      tl.to(section, {
        '--timeline-glow-opacity': 1,
        duration: 0.35,
      })
      /*
        .to(
          header,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.8,
          },
          0
        )
          */
        .to(
          line,
          {
            opacity: 1,
            scaleX: 1,
            ease: 'power2.out',
            duration: 1,
          },
          0.25
        )
        .to(
          items,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            filter: 'blur(0px)',
            stagger: 0.8,
            ease: 'power3.out',
            duration: 1.2,
          },
          0.45
        );

      return () => {
        tl.kill();
      };
    });

    mm.add('(max-width: 768px)', () => {
      /*
      gsap.set(header, {
        opacity: 0,
        y: 50,
        filter: 'blur(12px)',
      });
      */

      items.forEach((item, index) => {
        gsap.set(item, {
          opacity: 0,
          x: index % 2 === 0 ? -140 : 140,
          y: 24,
          scale: 0.9,
          filter: 'blur(12px)',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 50px',
          end: `+=${items.length * 360}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });

      tl.to(section, {
        '--timeline-glow-opacity': 1,
        duration: 0.25,
      })
      /*
        .to(
          header,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.8,
          },
          0
        )
          */
        .to(
          items,
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            stagger: 0.75,
            ease: 'power3.out',
            duration: 1,
          },
          0.4
        );

      return () => {
        tl.kill();
      };
    });
  }

  private initAboutBadgesAnimations(): void {
    const section = this.aboutBadgesSection?.nativeElement;
    const header = this.aboutBadgesHeader?.nativeElement;
    const cards = this.aboutBadgeCards.toArray().map((item) => item.nativeElement);

    if (!section || !header || !cards.length) return;

    gsap.set(header, {
      opacity: 0,
      y: 70,
      filter: 'blur(12px)',
    });

    gsap.set(cards, {
      opacity: 0,
      y: 120,
      scale: 0.86,
      rotateX: 16,
      filter: 'blur(14px)',
      transformOrigin: 'center bottom',
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        end: 'center 45%',
        scrub: 1.05,
      },
    });

    tl.to(section, {
      '--badges-glow-opacity': 1,
      duration: 0.35,
    })
      .to(
        header,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'power4.out',
          duration: 0.8,
        },
        0
      )
      .to(
        cards,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          filter: 'blur(0px)',
          stagger: {
            each: 0.12,
            from: 'center',
          },
          ease: 'power4.out',
          duration: 1,
        },
        0.25
      );

    cards.forEach((card, index) => {
      const scan = card.querySelector('.about-badge-card__scan');

      if (scan) {
        gsap.to(scan, {
          opacity: 1,
          yPercent: 240,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top 78%',
            end: 'bottom 35%',
            scrub: 1,
          },
        });
      }

      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;

        gsap.to(card, {
          rotateY: x,
          rotateX: y,
          duration: 0.35,
          ease: 'power2.out',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.45,
          ease: 'power2.out',
        });
      });
    });
  }

  get duplicatedBrands(): AboutBrand[] {
    return [...this.brands, ...this.brands];
  }

  private initAboutTechAnimations(): void {
    const section = this.aboutTechSection?.nativeElement;
    const header = this.aboutTechHeader?.nativeElement;
    const items = this.aboutTechItems.toArray().map((item) => item.nativeElement);
    const orbit = section?.querySelector('.about-tech-orbit');
    const glow = section?.querySelector('.about-tech-orbit__glow');

    if (!section || !header || !items.length || !orbit || !glow) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (max-width: 1400px) and (orientation: portrait)', () => {
      gsap.set(orbit, {
        opacity: 0,
        scale: 0.92,
        filter: 'blur(14px)',
      });

      items.forEach((item, index) => {
        const angle = (index / items.length) * Math.PI * 2;
        const radius = 260;

        gsap.set(item, {
          opacity: 0,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          scale: 0.45,
          rotate: gsap.utils.random(-18, 18),
          filter: 'blur(14px)',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top-=100',
          end: `+=${items.length * 130}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });

      tl.to(section, {
        '--tech-glow-opacity': 1,
        duration: 0.3,
      })
        .to(
          orbit,
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.9,
          },
          0.15
        )
        .to(
          items,
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            filter: 'blur(0px)',
            stagger: {
              each: 0.08,
              from: 'random',
            },
            ease: 'power4.out',
            duration: 1.15,
          },
          0.35
        );

      return () => {
        tl.kill();
      };
    });

    mm.add('(min-width: 768px)', () => {
      /*
      gsap.set(header, {
        opacity: 0,
        y: 70,
        filter: 'blur(12px)',
      });
      */

      gsap.set(orbit, {
        opacity: 0,
        scale: 0.92,
        filter: 'blur(14px)',
      });

      items.forEach((item, index) => {
        const angle = (index / items.length) * Math.PI * 2;
        const radius = 360;

        gsap.set(item, {
          opacity: 0,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          scale: 0.45,
          rotate: gsap.utils.random(-18, 18),
          filter: 'blur(14px)',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 20px',
          end: `+=${items.length * 180}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });

      tl.to(section, {
        '--tech-glow-opacity': 1,
        duration: 0.3,
      })
      /*
        .to(
          header,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.8,
          },
          0
        )
          */
        .to(
          orbit,
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.9,
          },
          0.15
        )
        .to(
          items,
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            filter: 'blur(0px)',
            stagger: {
              each: 0.08,
              from: 'random',
            },
            ease: 'power4.out',
            duration: 1.15,
          },
          0.35
        );

      gsap.to(glow, {
        rotate: 360,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.4,
        },
      });

      return () => {
        tl.kill();
      };
    });

    mm.add('(max-width: 767px)', () => {
      /*
      gsap.set(header, {
        opacity: 0,
        y: 50,
        filter: 'blur(12px)',
      });
      */

      gsap.set(orbit, {
        opacity: 0,
        y: 40,
        scale: 0.94,
        filter: 'blur(12px)',
      });

      items.forEach((item, index) => {
        gsap.set(item, {
          opacity: 0,
          x: index % 2 === 0 ? -120 : 120,
          scale: 0.9,
          filter: 'blur(10px)',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top+=72',
          end: `+=${items.length * 85}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });

      tl.to(section, {
        '--tech-glow-opacity': 1,
        duration: 0.25,
      })
      /*
        .to(
          header,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.8,
          },
          0
        )
          */
        .to(
          orbit,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 0.9,
          },
          0.18
        )
        .to(
          items,
          {
            opacity: 1,
            x: 0,
            scale: 1,
            filter: 'blur(0px)',
            stagger: 0.08,
            ease: 'power3.out',
            duration: 0.85,
          },
          0.32
        );

      return () => {
        tl.kill();
      };
    });
  }

}