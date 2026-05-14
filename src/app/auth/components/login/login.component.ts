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

import { ActivatedRoute, Router } from '@angular/router';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AuthService } from '../../services/auth.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('loginPage', { static: false })
  loginPage?: ElementRef<HTMLElement>;

  @ViewChild('loginHero', { static: false })
  loginHero?: ElementRef<HTMLElement>;

  @ViewChild('loginCard', { static: false })
  loginCard?: ElementRef<HTMLElement>;

  @ViewChild('loginSideCard', { static: false })
  loginSideCard?: ElementRef<HTMLElement>;

  @ViewChildren('loginField')
  loginFields?: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('loginMeta')
  loginMetaItems?: QueryList<ElementRef<HTMLElement>>;

  formLogin: FormGroup;

  returnUrl: string | null = null;

  showErrorModal = false;
  errorMessage = '';

  private gsapContext?: gsap.Context;

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _authService: AuthService,
    private route: ActivatedRoute,
  ) {
    this.formLogin = this.fb.group({
      email: new FormControl('angelitorogo@hotmail.com', [
        Validators.required,
        Validators.email,
      ]),
      password: new FormControl('Rod00gom!', Validators.required),
    });
  }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (this.returnUrl) this.returnUrl = decodeURIComponent(this.returnUrl);

    if (this._authService.isLoggedIn()) {
      this._router.navigateByUrl('/dashboard/home');
      return;
    }

    this._authService.getUserInfo().subscribe({
      next: (resp) => {
        if (resp?.user) {
          this._authService.setUser(resp.user);

          const redirectFromGuard = this._authService.consumeRedirectUrl();
          const redirectTo = redirectFromGuard || '/dashboard/home';

          this._router.navigateByUrl(redirectTo);
        }
      },
      error: () => {
        // No hay sesión válida.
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

  submit(): void {
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    const { email, password } = this.formLogin.value;

    this._authService.login(email, password).subscribe({
      next: (_res: any) => {
        this._authService.getUserInfo().subscribe({
          next: (response) => {
            this._authService.setUser(response.user);

            const redirectFromGuard = this._authService.consumeRedirectUrl();
            const redirectTo =
              redirectFromGuard || this.returnUrl || '/dashboard/home';

            this._router.navigateByUrl(redirectTo);
          },
          error: () => {
            const redirectFromGuard = this._authService.consumeRedirectUrl();
            const redirectTo =
              redirectFromGuard || this.returnUrl || '/dashboard/home';

            this._router.navigateByUrl(redirectTo);
          },
        });
      },
      error: (err) => {
        const error =
          'Login fallido: ' + (err?.error?.message || 'Error desconocido');

        this.errorMessage = error;

        if (
          typeof err?.error?.message === 'string' &&
          err.error.message.toLowerCase().includes('no subscribers')
        ) {
          console.log('auth caido');
          this.errorMessage =
            'Servicio de auth parece caído. Inténtelo de nuevo más tarde.';
        }

        this.showErrorModal = true;
      },
    });
  }

  closeErrorModal(): void {
    this.showErrorModal = false;
  }

  isInvalid(controlName: string, errorKey: string): boolean {
    const control = this.formLogin.get(controlName);
    if (!control) return false;

    return (control.touched || control.dirty) && !!control.errors?.[errorKey];
  }

  private initAnimations(): void {
    const root = this.loginPage?.nativeElement;

    if (!root) return;

    this.gsapContext = gsap.context(() => {
      this.animateHero();
      this.animateLoginCard();
      this.animateInfoCards();
    }, root);
  }

  private animateHero(): void {
    const hero = this.loginHero?.nativeElement;
    const sideCard = this.loginSideCard?.nativeElement;
    const metaItems =
      this.loginMetaItems?.map((item) => item.nativeElement) ?? [];

    if (!hero) return;

    const kicker = hero.querySelector('.login-kicker');
    const title = hero.querySelector('.login-title');
    const intro = hero.querySelector('.login-intro');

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

  private animateLoginCard(): void {
    const loginCard = this.loginCard?.nativeElement;
    const fields = this.loginFields?.map((item) => item.nativeElement) ?? [];

    if (!loginCard) return;

    gsap.from(loginCard, {
      opacity: 0,
      y: 90,
      scale: 0.96,
      filter: 'blur(12px)',
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: loginCard,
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
          trigger: loginCard,
          start: 'top 74%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  private animateInfoCards(): void {
    const cards = gsap.utils.toArray<HTMLElement>('.login-info-card');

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