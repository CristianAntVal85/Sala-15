import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  IonFooter,
  IonHeader,
  IonRouterOutlet,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ActiveLocalesService } from '../i18n/active-locales.service';
import { urlInLanguage } from '../i18n/locale-routing';

/** Header and footer shared by every page. */
@Component({
  imports: [
    IonFooter,
    IonHeader,
    IonRouterOutlet,
    IonTitle,
    IonToolbar,
    RouterLink,
    TranslocoPipe,
  ],
  selector: 'app-shell',
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  protected readonly year = new Date().getFullYear();
  protected readonly language = toSignal(this.transloco.langChanges$, {
    requireSync: true,
  });
  protected readonly locales = toSignal(
    inject(ActiveLocalesService).locales(),
    { initialValue: [] },
  );

  protected changeLanguage(language: string): void {
    this.router.navigateByUrl(
      urlInLanguage(this.router, this.router.url, language),
    );
  }
}
