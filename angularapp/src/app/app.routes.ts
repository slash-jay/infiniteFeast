import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/auth/register/register.component').then(m => m.RegisterComponent)
  },

  // Admin routes
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./components/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/add-food',
    loadComponent: () =>
      import('./components/admin/add-food-item/add-food-item.component').then(m => m.AddFoodItemComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/edit-food/:id',
    loadComponent: () =>
      import('./components/admin/add-food-item/add-food-item.component').then(m => m.AddFoodItemComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/orders',
    loadComponent: () =>
      import('./components/admin/manage-orders/manage-orders.component').then(m => m.ManageOrdersComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/analytics',
    loadComponent: () =>
      import('./components/admin/admin-analytics/admin-analytics.component').then(m => m.AdminAnalyticsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },

  // User routes
  {
    path: 'user/menu',
    loadComponent: () =>
      import('./components/user/menu/menu.component').then(m => m.MenuComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'USER' }
  },
  {
    path: 'user/cart',
    loadComponent: () =>
      import('./components/user/cart/cart.component').then(m => m.CartComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'USER' }
  },
  {
    path: 'user/orders',
    loadComponent: () =>
      import('./components/user/order-history/order-history.component').then(m => m.OrderHistoryComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'USER' }
  },
  {
    path: 'user/metrics',
    loadComponent: () =>
      import('./components/user/order-metrics/order-metrics.component').then(m => m.OrderMetricsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'USER' }
  },

  { path: '**', redirectTo: '/login' }
];
