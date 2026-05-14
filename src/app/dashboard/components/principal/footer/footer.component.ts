import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type FooterLink = {
  label: string;
  href: string;
};

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('footerRoot', { static: true })
  footerRoot!: ElementRef<HTMLElement>;

  currentYear = new Date().getFullYear();

  private footerContext?: gsap.Context;
  private readonly cleanupFns: (() => void)[] = [];

  readonly quickLinks: FooterLink[] = [
    { label: 'Inicio', href: '/dashboard/home' },
    { label: 'Sobre mí', href: '/dashboard/about' },
    { label: 'Portfolio', href: '/dashboard/portfolio' },
    { label: 'Herramientas propias', href: '/dashboard/herramientas' },
  ];

  readonly projectLinks: FooterLink[] = [
    { label: 'La Dama del Cancho', href: 'https://ladamadelcancho.com' },
    { label: 'SALA 2', href: 'https://sala2.argomez.com' },
    { label: 'MeteoWeather', href: 'https://meteo-weather.argomez.com' },
  ];

  readonly legalLinks: FooterLink[] = [
    { label: 'Términos y privacidad', href: '/dashboard/terms-privacy' },
    { label: 'Cookies', href: '/dashboard/info-cookies' },
    { label: 'Contacto', href: '/dashboard/contact' },
  ];

  constructor(private readonly zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      gsap.registerPlugin(ScrollTrigger);

      this.footerContext = gsap.context(() => {
        const footer = this.footerRoot.nativeElement;

        // --- Orchestrated entry timeline ---
        const tl = gsap.timeline({
          scrollTrigger: { trigger: footer, start: 'top 88%', once: true },
          defaults: { ease: 'power3.out' },
        });

        tl.from('.footer-command', { y: 26, opacity: 0, filter: 'blur(14px)', duration: 0.8 })
          .from('.footer-stats', { y: 20, opacity: 0, filter: 'blur(10px)', duration: 0.7 }, '-=0.5')
          .from('.footer-brand', { x: -46, y: 34, opacity: 0, filter: 'blur(16px)', duration: 1 }, '-=0.4')
          .from('.footer-hub', { x: 46, y: 34, opacity: 0, filter: 'blur(16px)', duration: 1 }, '<')
          .from('.footer-column', { y: 28, opacity: 0, scale: 0.96, filter: 'blur(10px)', duration: 0.8, stagger: 0.09 }, '-=0.6')
          .from('.footer-brand__badges span', { y: 18, opacity: 0, scale: 0.88, duration: 0.62, ease: 'back.out(1.75)', stagger: 0.07 }, '-=0.4')
          .from('.footer-social', { y: 14, opacity: 0, duration: 0.5 }, '-=0.3')
          .from('.dashboard-footer__bottom', { y: 24, opacity: 0, filter: 'blur(10px)', duration: 0.8 }, '-=0.4');

        // --- Scramble/glitch reveal on brand name ---
        const nameEl = footer.querySelector<HTMLElement>('.legal-brand__name');
        if (nameEl) {
          const original = nameEl.textContent?.trim() ?? 'ARGOMEZ';
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          const obj = { progress: 0 };

          gsap.to(obj, {
            progress: 1,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate() {
              nameEl.textContent = original
                .split('')
                .map((char, i) =>
                  i / original.length < obj.progress
                    ? char
                    : chars[Math.floor(Math.random() * chars.length)],
                )
                .join('');
            },
            onComplete() {
              nameEl.textContent = original;
            },
            scrollTrigger: { trigger: footer, start: 'top 82%', once: true },
          });
        }

        // --- Stats counter animation ---
        footer.querySelectorAll<HTMLElement>('.footer-stat__num').forEach(el => {
          const target = parseInt(el.getAttribute('data-target') ?? '0', 10);
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = Math.round(obj.val).toLocaleString('es-ES');
            },
            scrollTrigger: { trigger: footer, start: 'top 88%', once: true },
          });
        });

        // --- Magnetic hover on links ---
        footer.querySelectorAll<HTMLElement>('.footer-link').forEach(link => {
          const onMove = (e: MouseEvent) => {
            const rect = link.getBoundingClientRect();
            const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
            const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
            gsap.to(link, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
          };
          const onLeave = () => {
            gsap.to(link, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
          };
          link.addEventListener('mousemove', onMove);
          link.addEventListener('mouseleave', onLeave);
          this.cleanupFns.push(() => {
            link.removeEventListener('mousemove', onMove);
            link.removeEventListener('mouseleave', onLeave);
          });
        });

        // --- Ambient floating animations ---
        gsap.to('.dashboard-footer__beam', {
          rotate: 10,
          scale: 1.08,
          duration: 9,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to('.dashboard-footer__orb--green', {
          xPercent: 18,
          yPercent: -8,
          scale: 1.08,
          duration: 8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to('.dashboard-footer__orb--blue', {
          xPercent: -14,
          yPercent: 10,
          scale: 1.12,
          duration: 9.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to('.dashboard-footer__orb--purple', {
          xPercent: 9,
          yPercent: -14,
          scale: 1.1,
          duration: 10.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to('.dashboard-footer__orb--teal', {
          xPercent: -12,
          yPercent: 9,
          scale: 1.14,
          duration: 11.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }, this.footerRoot.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.footerContext?.revert();
    this.cleanupFns.forEach(fn => fn());
  }

  trackByLabel(_index: number, item: FooterLink): string {
    return item.label;
  }

  isExternalLink(url: string): boolean {
    return /^https?:\/\//.test(url);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
