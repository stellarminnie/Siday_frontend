import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'dashboard',
    redirectTo: 'dashboard/library',
    pathMatch: 'full',
  },
  {
    path: 'dashboard/library',
    loadComponent: () => import('./pages/library/library.component').then((m) => m.LibraryComponent),
  },
  {
    path: 'dashboard/create',
    loadComponent: () => import('./pages/create/create.component').then((m) => m.CreateComponent),
  },
  {
    path: 'dashboard/create/chapter/:id',
    loadComponent: () => import('./pages/create/chapter-editor.component').then((m) => m.ChapterEditorComponent),
  },
  {
    path: 'dashboard/drafts',
    loadComponent: () => import('./pages/drafts/drafts.component').then((m) => m.DraftsComponent),
  },
  {
    path: 'dashboard/settings',
    loadComponent: () => import('./pages/account/account.component').then((m) => m.AccountComponent),
  },
  {
    path: 'library',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'reader/:id',
    loadComponent: () => import('./pages/reader/reader.component').then((m) => m.ReaderComponent),
  },
  {
    path: 'create',
    redirectTo: 'dashboard/create',
    pathMatch: 'full',
  },
  {
    path: 'drafts',
    redirectTo: 'dashboard/drafts',
    pathMatch: 'full',
  },
  {
    path: 'account',
    redirectTo: 'dashboard/settings',
    pathMatch: 'full',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },
  {
    path: 'api-demo',
    loadComponent: () => import('./pages/api-demo/api-demo.component').then((m) => m.ApiDemoComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
