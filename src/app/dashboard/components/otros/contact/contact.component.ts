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

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { environment } from '../../../../../environments/environment';
import { MailService } from '../../../services/mail.service';
import { CookiePreferencesService } from '../../../services/cookie-preferences.service';
import { LogsService } from '../../../../shared/services/logs.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('contactPage', { static: false })
  contactPage?: ElementRef<HTMLElement>;

  @ViewChild('contactHero', { static: false })
  contactHero?: ElementRef<HTMLElement>;

  @ViewChild('contactFormCard', { static: false })
  contactFormCard?: ElementRef<HTMLElement>;

  @ViewChild('contactSideCard', { static: false })
  contactSideCard?: ElementRef<HTMLElement>;

  @ViewChildren('contactField')
  contactFields?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('contactMeta')
  contactMetaItems?: QueryList<ElementRef<HTMLElement>>;

  formContact: FormGroup;

  isSubmitting = false;
  submitSuccess: string | null = null;
  submitError: string | null = null;
  titleModal: string | null = null;
  showModal = false;

  siteKey = environment.KEY_RCAPTCHA;
  appName = environment.APP_NAME;

  recaptchaToken: string | null = null;

  functionalEnabled = false;

  private prefsSub?: Subscription;
  private gsapContext?: gsap.Context;

  constructor(
    private fb: FormBuilder,
    private mailService: MailService,
    private cookiePrefs: CookiePreferencesService,
    private router: Router,
    private logsService: LogsService,
  ) {
    this.formContact = this.fb.group({
      nombre: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
      ]),
      email: new FormControl('', [Validators.required, Validators.email]),
      asunto: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
      ]),
      text: new FormControl('', [Validators.required, Validators.minLength(10)]),
      recaptcha: new FormControl(null, [Validators.required]),
    });
  }

  ngOnInit(): void {
    this.logsService.logEvent('dashboard.contacto', 'contact', {
      module: 'dashboard',
      message: 'El usuario ha navegado a contacto',
      entityType: 'contacto',
      entityId: 'dashboard/contacto',
      metadata: {
        source: 'dashboard.contacto',
      },
    });

    this.functionalEnabled = this.cookiePrefs.hasConsent('functional');

    const nombreCtrl = this.formContact.get('nombre');
    const apellidoCtrl = this.formContact.get('apellido');
    const emailCtrl = this.formContact.get('email');
    const asuntoCtrl = this.formContact.get('asunto');
    const textCtrl = this.formContact.get('text');

    if (!this.functionalEnabled) {
      nombreCtrl?.disable({ emitEvent: false });
      apellidoCtrl?.disable({ emitEvent: false });
      emailCtrl?.disable({ emitEvent: false });
      asuntoCtrl?.disable({ emitEvent: false });
      textCtrl?.disable({ emitEvent: false });
    }

    this.prefsSub = this.cookiePrefs.prefs$.subscribe((prefs) => {
      this.functionalEnabled = prefs.functional;

      if (prefs.functional) {
        nombreCtrl?.enable({ emitEvent: false });
        apellidoCtrl?.enable({ emitEvent: false });
        emailCtrl?.enable({ emitEvent: false });
        asuntoCtrl?.enable({ emitEvent: false });
        textCtrl?.enable({ emitEvent: false });
      } else {
        nombreCtrl?.disable({ emitEvent: false });
        apellidoCtrl?.disable({ emitEvent: false });
        emailCtrl?.disable({ emitEvent: false });
        asuntoCtrl?.disable({ emitEvent: false });
        textCtrl?.disable({ emitEvent: false });
      }
    });
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.initAnimations();
    });
  }

  ngOnDestroy(): void {
    this.prefsSub?.unsubscribe();
    this.gsapContext?.revert();
  }

  onCaptchaResolved(token: string | null): void {
    this.recaptchaToken = token;
    this.formContact.get('recaptcha')?.setValue(token);
    this.formContact.get('recaptcha')?.markAsDirty();
    this.formContact.get('recaptcha')?.updateValueAndValidity();
  }

  onCaptchaError(_evt: any): void {
    console.warn('[Contact] Error interno de reCAPTCHA', _evt);
    this.recaptchaToken = null;
    this.formContact.get('recaptcha')?.setValue(null);
    this.formContact.get('recaptcha')?.updateValueAndValidity();
  }

  submit(): void {
    if (!this.functionalEnabled) {
      this.submitSuccess = null;
      this.submitError =
        'Para enviar este formulario necesitas aceptar las cookies funcionales.';
      this.titleModal = 'Cookies requeridas';
      this.showModal = true;
      return;
    }

    this.submitSuccess = null;
    this.submitError = null;

    if (this.formContact.invalid) {
      this.formContact.markAllAsTouched();
      return;
    }

    const { nombre, apellido, email, asunto, text } = this.formContact.value;

    this.isSubmitting = true;

    this.mailService
      .createMail({ nombre, apellido, email, asunto, text, nameApp: this.appName })
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.showModal = true;
          this.titleModal = 'Mensaje enviado';
          this.submitSuccess =
            'Tu mensaje se ha enviado correctamente. ¡Gracias por contactar!';
          this.submitError = null;

          this.formContact.reset();
          this.recaptchaToken = null;

          this.logsService.logEvent('dashboard.contacto.enviado', 'mail', {
            module: 'dashboard',
            message: 'El usuario ha enviado un mail',
            entityType: 'contacto',
            entityId: 'dashboard/contacto',
            metadata: {
              source: 'dashboard.contacto.enviado',
            },
          });
        },
        error: (err: any) => {
          console.error('[Contact] Error al enviar mail', err);
          this.isSubmitting = false;
          this.showModal = true;
          this.titleModal = 'Error en el envío';
          this.submitSuccess = null;
          this.submitError =
            'Ha ocurrido un error al enviar el mensaje. Inténtalo de nuevo en unos minutos.';
        },
      });
  }

  hasError(controlName: string, error: string): boolean {
    const ctrl = this.formContact.get(controlName);
    return !!ctrl && ctrl.touched && ctrl.hasError(error);
  }

  openCookieSettings(): void {
    this.router.navigate(['/dashboard/info-cookies']);
  }

  closeModal(): void {
    this.showModal = false;
  }

  private initAnimations(): void {
    const root = this.contactPage?.nativeElement;

    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateForm();
      this.animateInfoCards();
    }, root);
  }

  private animateHero(): void {
    const hero = this.contactHero?.nativeElement;
    const sideCard = this.contactSideCard?.nativeElement;
    const metaItems = this.contactMetaItems?.map((item) => item.nativeElement) ?? [];

    if (!hero) return;

    const kicker = hero.querySelector('.contact-kicker');
    const title = hero.querySelector('.title');
    const subtitle = hero.querySelector('.contact-subtitle');

    const timeline = gsap.timeline({
      defaults: {
        ease: 'power4.out',
        duration: 1,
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
          y: 58,
          filter: 'blur(12px)',
        },
        '-=0.72',
      )
      .from(
        subtitle,
        {
          opacity: 0,
          y: 34,
          filter: 'blur(8px)',
        },
        '-=0.62',
      )
      .from(
        metaItems,
        {
          opacity: 0,
          y: 20,
          scale: 0.9,
          stagger: 0.08,
          ease: 'back.out(1.5)',
        },
        '-=0.45',
      );

    if (sideCard) {
      timeline.from(
        sideCard,
        {
          opacity: 0,
          x: 80,
          y: 24,
          scale: 0.94,
          rotateY: -8,
          filter: 'blur(10px)',
        },
        '-=0.95',
      );
    }
  }

  private animateForm(): void {
    const formCard = this.contactFormCard?.nativeElement;
    const fields = this.contactFields?.map((item) => item.nativeElement) ?? [];

    if (!formCard) return;

    gsap.from(formCard, {
      opacity: 0,
      y: 90,
      scale: 0.96,
      filter: 'blur(12px)',
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: formCard,
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });

    if (fields.length) {
      gsap.from(fields, {
        opacity: 0,
        y: 38,
        stagger: 0.07,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: formCard,
          start: 'top 72%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  private animateInfoCards(): void {
    const cards = gsap.utils.toArray<HTMLElement>('.contact-info-card');

    if (!cards.length) return;

    gsap.set(cards, {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: 'none',
      clearProps: 'filter',
    });

    gsap.from(cards, {
      opacity: 0,
      x: 70,
      scale: 0.94,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: cards[0],
        start: 'top 84%',
        toggleActions: 'play none none reverse',
      },
    });
  }
}