import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import { catchError, map, of } from 'rxjs';
import { HealthService } from '../../core/health/health.service';

@Component({
  imports: [IonContent, TranslocoPipe],
  selector: 'app-home',
  templateUrl: './home.page.html',
})
export class HomePage {
  protected readonly apiStatus = toSignal(
    inject(HealthService)
      .getHealth()
      .pipe(
        map((health) => health.status),
        catchError(() => of('unavailable')),
      ),
    { initialValue: 'checking' },
  );
}
