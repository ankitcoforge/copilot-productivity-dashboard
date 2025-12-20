import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'metrics',
    loadComponent: () => import('./features/metrics/productivity-metrics.component').then(m => m.ProductivityMetricsComponent)
  },
  {
    path: 'test-metrics',
    loadComponent: () => import('./features/test-metrics/test-metrics.component').then(m => m.TestMetricsComponent)
  }
];
