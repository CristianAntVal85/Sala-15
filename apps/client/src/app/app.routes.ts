import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin.guard';
import {
  localeGuard,
  redirectToPreferredLocale,
} from './core/i18n/locale-routing';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: redirectToPreferredLocale },
  {
    path: ':locale',
    loadComponent: () => import('./core/layout/shell').then((m) => m.Shell),
    canActivate: [localeGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'browse',
        loadComponent: () =>
          import('./pages/browse/browse.page').then((m) => m.BrowsePage),
      },
      {
        path: 'director/:slug',
        loadComponent: () =>
          import('./pages/director/director.page').then((m) => m.DirectorPage),
      },
      {
        path: 'film/:slug',
        loadComponent: () =>
          import('./pages/film/film.page').then((m) => m.FilmPage),
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./pages/login/login.page').then((m) => m.LoginPage),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./pages/admin/admin.page').then((m) => m.AdminPage),
      },
    ],
  },
];
