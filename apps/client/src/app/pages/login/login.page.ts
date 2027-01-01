import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NavigationStart, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent, NavController } from '@ionic/angular';
import { filter, takeUntil } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

type LoginError = 'invalid' | 'tooMany' | 'failed';

const ERRORS: Record<number, LoginError> = { 401: 'invalid', 429: 'tooMany' };

@Component({
  imports: [IonContent, ReactiveFormsModule, TranslocoPipe],
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly navigation = inject(NavController);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected readonly sending = signal(false);
  protected readonly error = signal<LoginError | null>(null);

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  private readonly leaving = this.router.events.pipe(
    filter((event) => event instanceof NavigationStart),
    takeUntilDestroyed(),
  );

  constructor() {
    // Ionic can keep this page alive, hidden: the password must not stay in it.
    this.leaving.subscribe(() => {
      this.form.reset();
      this.sending.set(false);
      this.error.set(null);
    });
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.sending()) {
      return;
    }
    this.sending.set(true);
    this.error.set(null);

    // A visitor who leaves meanwhile must not be pulled to the admin panel.
    const login = this.auth.login(this.form.getRawValue());
    login.pipe(takeUntil(this.leaving)).subscribe({
      // As root, so that going back does not return here.
      next: () => this.navigation.navigateRoot(this.returnUrl()),
      error: ({ status }: HttpErrorResponse) => {
        this.sending.set(false);
        this.error.set(ERRORS[status] ?? 'failed');
      },
    });
  }

  /** Where the visitor was going; for now only admins log in. */
  private returnUrl(): string {
    const { returnUrl } = this.router.parseUrl(this.router.url).queryParams;

    // Only the admin guard sends one, but a link could carry any address. The
    // language is the current one: it may have changed on this page.
    const [, page = '/admin'] =
      /^\/[a-z]{2}(\/admin(?:[/?][\w/?=&-]*)?)$/.exec(String(returnUrl)) ?? [];

    return `/${this.transloco.getActiveLang()}${page}`;
  }
}
