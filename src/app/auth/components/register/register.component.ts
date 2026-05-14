import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import { Router } from '@angular/router';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AuthService } from '../../services/auth.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('registerPage', { static: false })
  registerPage?: ElementRef<HTMLElement>;

  @ViewChild('registerHero', { static: false })
  registerHero?: ElementRef<HTMLElement>;

  @ViewChild('registerCard', { static: false })
  registerCard?: ElementRef<HTMLElement>;

  @ViewChild('registerSideCard', { static: false })
  registerSideCard?: ElementRef<HTMLElement>;

  @ViewChildren('registerField')
  registerFields?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('registerMeta')
  registerMetaItems?: QueryList<ElementRef<HTMLElement>>;

  formRegister: FormGroup;
  returnUrl: string | null = null;

  showErrorModal = false;
  errorMessage = '';

  private gsapContext?: gsap.Context;

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _authService: AuthService,
  ) {
    this.formRegister = this.fb.group(
      {
        fullName: new FormControl('', [
          Validators.required,
          Validators.minLength(3),
        ]),
        email: new FormControl('', [Validators.required, Validators.email]),
        password1: new FormControl('', [
          Validators.required,
          Validators.minLength(8),
        ]),
        password2: new FormControl('', [
          Validators.required,
          Validators.minLength(8),
        ]),
      },
      { validators: this.passwordsMatchValidator },
    );
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.initAnimations();
    });
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  submit(): void {
    if (this.formRegister.invalid) {
      this.formRegister.markAllAsTouched();
      return;
    }

    const { fullName, email, password1, password2 } = this.formRegister.value;

    if (password1 !== password2) {
      this.formRegister.setErrors({ passwordMismatch: true });
      return;
    }

    this._authService.register(fullName, email, password1).subscribe({
      next: () => {
        this._router.navigate(['/auth/login']);
      },
      error: (err) => {
        const error =
          'Registro fallido: ' + (err?.error?.message || 'Error desconocido');

        this.errorMessage = error;

        if (
          typeof err?.error?.message === 'string' &&
          err.error.message.toLowerCase().includes('no subscribers')
        ) {
          this.errorMessage =
            'Servicio de auth parece caído. Inténtelo de nuevo más tarde.';
        }

        this.showErrorModal = true;
      },
    });
  }

  get passMismatch(): boolean {
    return (
      (this.formRegister.touched || this.formRegister.dirty) &&
      !!this.formRegister.errors?.['passwordMismatch']
    );
  }

  closeErrorModal(): void {
    this.showErrorModal = false;
  }

  isInvalid(controlName: string, errorKey: string): boolean {
    const control = this.formRegister.get(controlName);
    if (!control) return false;

    return (control.touched || control.dirty) && !!control.errors?.[errorKey];
  }

  private passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const p1 = group.get('password1')?.value;
    const p2 = group.get('password2')?.value;

    if (!p1 || !p2) return null;

    return p1 === p2 ? null : { passwordMismatch: true };
  }

  private initAnimations(): void {
    const root = this.registerPage?.nativeElement;

    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateRegisterCard();
      this.animateInfoCards();
    }, root);
  }

  private animateHero(): void {
    const hero = this.registerHero?.nativeElement;
    const sideCard = this.registerSideCard?.nativeElement;
    const metaItems =
      this.registerMetaItems?.map((item) => item.nativeElement) ?? [];

    if (!hero) return;

    const kicker = hero.querySelector('.register-kicker');
    const title = hero.querySelector('.register-title');
    const intro = hero.querySelector('.register-intro');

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
        intro,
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
      timeline.fromTo(
        sideCard,
        {
          opacity: 0,
          x: 80,
          y: 24,
          scale: 0.94,
          rotateY: -8,
          filter: 'blur(10px)',
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotateY: 0,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power4.out',
        },
        '-=0.95',
      );
    }
  }

  private animateRegisterCard(): void {
    const registerCard = this.registerCard?.nativeElement;
    const fields = this.registerFields?.map((item) => item.nativeElement) ?? [];

    if (!registerCard) return;

    gsap.from(registerCard, {
      opacity: 0,
      y: 90,
      scale: 0.96,
      filter: 'blur(12px)',
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: registerCard,
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });

    if (fields.length) {
      gsap.from(fields, {
        opacity: 0,
        y: 38,
        stagger: 0.08,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: registerCard,
          start: 'top 74%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  private animateInfoCards(): void {
    const cards = gsap.utils.toArray<HTMLElement>('.register-info-card');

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