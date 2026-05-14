// src/app/features/legal/cookies-settings/cookies-settings.component.ts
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
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { environment } from '../../../../../environments/environment';
import { CookiePreferencesService, CookiePrefs } from '../../../services/cookie-preferences.service';
import { AppModalMode } from '../../modal/modal/modal.component';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-cookies-settings',
  templateUrl: './cookies-settings.component.html',
  styleUrl: './cookies-settings.component.css',
})
export class CookiesSettingsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('pageRoot') pageRoot?: ElementRef<HTMLElement>;
  @ViewChild('heroBlock') heroBlock?: ElementRef<HTMLElement>;
  @ViewChild('introCard') introCard?: ElementRef<HTMLElement>;
  @ViewChild('actionsBlock') actionsBlock?: ElementRef<HTMLElement>;
  @ViewChild('footerBlock') footerBlock?: ElementRef<HTMLElement>;

  @ViewChildren('sectionCard') sectionCards?: QueryList<ElementRef<HTMLElement>>;

  form!: FormGroup<{
    functional: FormControl<boolean>;
    analytics: FormControl<boolean>;
  }>;

  currentYear = new Date().getFullYear();
  lastUpdate = '7 de abril de 2026';

  saveMessage: string | null = null;

  appName: string = environment.APP_NAME;

  modalVisible = false;
  modalMode: AppModalMode = 'info';
  modalTitle = '';
  modalMessage = '';
  modalConfirmText = 'Aceptar';
  modalCancelText = 'Cancelar';
  modalPlaceholder = '';
  modalInputValue = '';
  modalLoading = false;

  private gsapContext?: gsap.Context;

  constructor(
    private fb: FormBuilder,
    private cookiePrefs: CookiePreferencesService,
  ) {}

  ngOnInit(): void {
    const snapshot = this.cookiePrefs.getSnapshot();

    this.form = this.fb.group({
      functional: this.fb.nonNullable.control(snapshot.functional),
      analytics: this.fb.nonNullable.control(snapshot.analytics),
    });
  }

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);

    const root = this.pageRoot?.nativeElement;

    if (!root) {
      return;
    }

    this.gsapContext = gsap.context(() => {
      this.initIntroAnimation();
      this.initCardsAnimation();
      //this.initMouseGlow();
      this.initFloatingOrbs();
    }, root);
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  savePrefs(): void {
    const prefs = this.form.getRawValue() as CookiePrefs;

    this.cookiePrefs.setPrefs(prefs);

    this.saveMessage = 'Tus preferencias de cookies se han guardado correctamente.';
    this.openInfoModal('Preferencias guardadas', this.saveMessage);
  }

  private initIntroAnimation(): void {
    const hero = this.heroBlock?.nativeElement;
    const intro = this.introCard?.nativeElement;
    const actions = this.actionsBlock?.nativeElement;
    const footer = this.footerBlock?.nativeElement;

    const items = [hero, intro, actions, footer].filter(Boolean) as HTMLElement[];

    gsap.from(items, {
      autoAlpha: 0,
      y: 34,
      scale: 0.985,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12,
      clearProps: 'transform',
    });
  }

  private initCardsAnimation(): void {
    const cards = this.sectionCards?.map((card) => card.nativeElement) ?? [];

    cards.forEach((card, index) => {
      gsap.from(card, {
        autoAlpha: 0,
        y: 48,
        rotateX: index % 2 === 0 ? 4 : -4,
        scale: 0.975,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 86%',
          once: true,
        },
      });
    });
  }

  private initMouseGlow(): void {
    const cards = [
      this.introCard?.nativeElement,
      ...(this.sectionCards?.map((card) => card.nativeElement) ?? []),
    ].filter(Boolean) as HTMLElement[];

    cards.forEach((card) => {
      const onMove = (event: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        card.style.setProperty('--mx', `${x}%`);
        card.style.setProperty('--my', `${y}%`);
      };

      card.addEventListener('mousemove', onMove);
    });
  }

  private initFloatingOrbs(): void {
    const root = this.pageRoot?.nativeElement;

    if (!root) {
      return;
    }

    const orbs = root.querySelectorAll<HTMLElement>('.legal-bg-orb');

    orbs.forEach((orb, index) => {
      gsap.to(orb, {
        x: index % 2 === 0 ? 28 : -28,
        y: index % 2 === 0 ? -18 : 18,
        scale: index === 1 ? 1.08 : 1.04,
        duration: 7 + index,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    });
  }

  private openInfoModal(title: string, message: string): void {
    this.modalMode = 'info';
    this.modalTitle = title;
    this.modalMessage = message;
    this.modalConfirmText = 'Aceptar';
    this.modalCancelText = '';
    this.modalPlaceholder = '';
    this.modalInputValue = '';
    this.modalLoading = false;
    this.modalVisible = true;
  }

  closeModal(): void {
    if (this.modalLoading) {
      return;
    }

    this.modalVisible = false;
    this.modalLoading = false;
    this.modalInputValue = '';
  }

  onModalConfirm(): void {
    this.closeModal();
  }
}