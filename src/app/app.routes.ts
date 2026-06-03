import { Routes } from '@angular/router';
import { Homepage } from './components/homepage/homepage';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', component: Homepage },
  { path: 'home', redirectTo: '', pathMatch: 'full' },
  {
    path: 'blogpost/:id',
    loadComponent: () => import('./components/post-view/post-view').then((m) => m.PostView),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'features',
    loadComponent: () => import('./components/features/features').then((m) => m.Features),
  },
  { path: '**', redirectTo: '' },
];
