import { Component, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent, NavController } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';

/** Provisional: the real panel arrives in phase 2.9. */
@Component({
  imports: [IonContent, TranslocoPipe],
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrl: './admin.page.scss',
})
export class AdminPage {
  private readonly auth = inject(AuthService);
  private readonly navigation = inject(NavController);
  private readonly transloco = inject(TranslocoService);

  // Read by the guard. Ionic may reuse this page for another account.
  protected readonly account = this.auth.account;
  protected readonly logoutFailed = signal(false);

  protected logout(): void {
    this.logoutFailed.set(false);
    this.auth.logout().subscribe({
      // As root, so that going back does not return here.
      next: () =>
        this.navigation.navigateRoot([
          '/',
          this.transloco.getActiveLang(),
          'login',
        ]),
      error: () => this.logoutFailed.set(true),
    });
  }
}
