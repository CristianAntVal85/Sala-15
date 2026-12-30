import { Routes } from '@angular/router';
import {
  localeGuard,
  redirectToPreferredLocale,
} from './core/i18n/locale-routing';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: redirectToPreferredLocale },
  {
    path: ':locale',
    canActivate: [localeGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.page').then((m) => m.HomePage),
      },
    ],
  },
];
