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
import { Subscription } from 'rxjs';
import { ThemeMode, ThemeService } from '../../services/theme.service';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
})
export class SettingsComponent implements OnInit, AfterViewInit, OnDestroy {
  currentMode: ThemeMode = 'dark';
  private themeSub?: Subscription;

  @ViewChild('settingsRoot', { static: false })
  settingsRoot?: ElementRef<HTMLElement>;

  @ViewChild('settingsHeader', { static: false })
  settingsHeader?: ElementRef<HTMLElement>;

  @ViewChildren('settingsCard')
  settingsCards?: QueryList<ElementRef<HTMLElement>>;

  private gsapContext?: gsap.Context;

  reactiveBackgroundEnabled = false;
  glowEffectEnabled = false;
  reducedMotionEnabled = false;

  private readonly reactiveBackgroundKey = 'ui-reactive-background';
  private readonly glowEffectKey = 'ui-glow-effect';
  private readonly reducedMotionKey = 'ui-reduced-motion';

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    this.currentMode = this.themeService.getCurrentMode();

    this.themeSub = this.themeService.mode$.subscribe((mode) => {
      this.currentMode = mode;
    });

    this.loadUiPreferences();
    this.applyUiPreferences();
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.initSettingsAnimations();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
    this.themeSub?.unsubscribe();
  }

  setMode(mode: ThemeMode): void {
    this.themeService.setMode(mode);
  }

  toggleReactiveBackground(): void {
    this.reactiveBackgroundEnabled = !this.reactiveBackgroundEnabled;
    localStorage.setItem(
      this.reactiveBackgroundKey,
      String(this.reactiveBackgroundEnabled)
    );
    this.applyReactiveBackground();
  }

  toggleGlowEffect(): void {
    this.glowEffectEnabled = !this.glowEffectEnabled;
    localStorage.setItem(this.glowEffectKey, String(this.glowEffectEnabled));
    this.applyGlowEffect();
  }

  toggleReducedMotion(): void {
    this.reducedMotionEnabled = !this.reducedMotionEnabled;
    localStorage.setItem(
      this.reducedMotionKey,
      String(this.reducedMotionEnabled)
    );
    this.applyReducedMotion();
  }

  private loadUiPreferences(): void {
    const savedReactiveBackground = localStorage.getItem(
      this.reactiveBackgroundKey
    );
    const savedGlowEffect = localStorage.getItem(this.glowEffectKey);
    const savedReducedMotion = localStorage.getItem(this.reducedMotionKey);

    this.reactiveBackgroundEnabled =
      savedReactiveBackground !== null ? savedReactiveBackground === 'true' : false;

    this.glowEffectEnabled =
      savedGlowEffect !== null ? savedGlowEffect === 'true' : false;

    this.reducedMotionEnabled =
      savedReducedMotion !== null ? savedReducedMotion === 'true' : false;
  }

  private applyUiPreferences(): void {
    this.applyReactiveBackground();
    this.applyGlowEffect();
    this.applyReducedMotion();
  }

  private applyReactiveBackground(): void {
    const root = document.documentElement;

    if (this.reactiveBackgroundEnabled) {
      root.classList.remove('ui-no-reactive-bg');
    } else {
      root.classList.add('ui-no-reactive-bg');
    }
  }

  private applyGlowEffect(): void {
    const root = document.documentElement;

    if (this.glowEffectEnabled) {
      root.classList.remove('ui-no-glow');
    } else {
      root.classList.add('ui-no-glow');
    }
  }

  private applyReducedMotion(): void {
    const root = document.documentElement;

    if (this.reducedMotionEnabled) {
      root.classList.add('ui-reduced-motion');
    } else {
      root.classList.remove('ui-reduced-motion');
    }
  }

  resetSettings(): void {
    localStorage.removeItem('theme-mode');
    localStorage.removeItem('ui-reactive-background');
    localStorage.removeItem('ui-glow-effect');
    localStorage.removeItem('ui-reduced-motion');

    // Reset visual inmediato
    this.themeService.setMode('dark');

    this.reactiveBackgroundEnabled = false;
    this.glowEffectEnabled = false;
    this.reducedMotionEnabled = false;

    this.applyUiPreferences();
  }

  private initSettingsAnimations(): void {
    const root = this.settingsRoot?.nativeElement;
    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHeader();
      this.animateCards();
      this.animateInteractiveItems();
      this.animateBackground();
    }, root);
  }

  private animateHeader(): void {
    const header = this.settingsHeader?.nativeElement;
    if (!header) return;

    const kicker = header.querySelector('.settings-kicker');
    const title = header.querySelector('h1');
    const subtitle = header.querySelector('p');

    gsap.set([kicker, title, subtitle], {
      opacity: 0,
      y: 34,
      filter: 'blur(10px)',
    });

    gsap
      .timeline({
        defaults: {
          ease: 'power3.out',
        },
      })
      .to(kicker, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.75,
      })
      .to(
        title,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.9,
        },
        '-=0.45'
      )
      .to(
        subtitle,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.75,
        },
        '-=0.45'
      );
  }

  private animateCards(): void {
    const cards = this.settingsCards?.map((item) => item.nativeElement) ?? [];
    if (!cards.length) return;

    gsap.set(cards, {
      opacity: 0,
      y: 80,
      scale: 0.96,
      rotateX: 8,
      filter: 'blur(12px)',
      transformPerspective: 1200,
      transformOrigin: 'center top',
    });

    cards.forEach((card, index) => {
      gsap.to(card, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        filter: 'blur(0px)',
        duration: 1,
        delay: index * 0.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          end: 'top 58%',
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });
    });
  }

  private animateInteractiveItems(): void {
    const root = this.settingsRoot?.nativeElement;
    if (!root) return;

    const items = root.querySelectorAll('.settings-option, .settings-toggle, .settings-reset-btn');

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        gsap.to(item, {
          y: -5,
          scale: 1.015,
          duration: 0.28,
          ease: 'power2.out',
        });
      });

      item.addEventListener('mouseleave', () => {
        gsap.to(item, {
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: 'power2.out',
        });
      });
    });
  }

  private animateBackground(): void {
    const root = this.settingsRoot?.nativeElement;
    if (!root) return;

    gsap.to(root, {
      '--settings-glow-y': '78%',
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }
}