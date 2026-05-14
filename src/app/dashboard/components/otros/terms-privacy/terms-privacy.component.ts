// src/app/features/legal/terms-privacy/terms-privacy.component.ts

import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren
} from '@angular/core';

import { environment } from '../../../../../environments/environment';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-terms-privacy',
  templateUrl: './terms-privacy.component.html',
  styleUrl: './terms-privacy.component.css'
})
export class TermsPrivacyComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChildren('legalSection') legalSections!: QueryList<ElementRef<HTMLElement>>;

  currentYear = new Date().getFullYear();
  lastUpdate = '7 de abril de 2026';
  appName = environment.APP_NAME;

  private ctx?: gsap.Context;

  constructor(private host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngAfterViewInit(): void {
    this.ctx = gsap.context(() => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) return;

      gsap.from('.legal-hero', {
        opacity: 0,
        y: 34,
        duration: 0.9,
        ease: 'power3.out'
      });

      gsap.from('.legal-hero__glow', {
        opacity: 0,
        scale: 0.8,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.15
      });

      gsap.from('.legal-aside', {
        opacity: 0,
        x: -28,
        duration: 0.85,
        ease: 'power3.out',
        delay: 0.2
      });

      gsap.from('.legal-footer', {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.legal-footer',
          start: 'top 90%'
        }
      });

      this.legalSections.forEach((sectionRef, index) => {
        const section = sectionRef.nativeElement;

        gsap.from(section, {
          opacity: 0,
          y: 54,
          rotateX: 7,
          scale: 0.965,
          duration: 0.85,
          ease: 'power3.out',
          delay: index === 0 ? 0.15 : 0,
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
          }
        });
      });

      gsap.to('.legal-bg-orb--green', {
        yPercent: 18,
        xPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.legal-page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2
        }
      });

      gsap.to('.legal-bg-orb--blue', {
        yPercent: -14,
        xPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.legal-page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.4
        }
      });

      gsap.to('.legal-bg-orb--purple', {
        yPercent: 10,
        xPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.legal-page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.6
        }
      });
    }, this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}