import { Routes } from '@angular/router';
import { authGuard } from '../features/auth/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('../features/auth/components/login/login.component').then(
        (module) => module.LoginComponent,
      ),
  },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../home-page/home-page.component').then((module) => module.HomePageComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('../users-page/users-page.component').then((module) => module.UsersPageComponent),
      },
      {
        path: 'posts',
        loadChildren: () =>
          import('../features/posts/posts.routes').then((module) => module.POSTS_ROUTES),
      },
      {
        path: '**',
        loadComponent: () =>
          import('../not-found-page/not-found-page.component').then(
            (module) => module.NotFoundPageComponent,
          ),
      },
    ],
  },
];
