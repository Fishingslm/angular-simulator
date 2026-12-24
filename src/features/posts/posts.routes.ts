import { Routes } from '@angular/router';
import { postResolver } from './resolvers/post.resolver';

export const POSTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/posts/posts.component').then((module) => module.PostsComponent),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./components/post-create/post-create.component').then(
        (module) => module.PostCreateComponent,
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/post-detail/post-detail.component').then(
        (module) => module.PostDetailComponent,
      ),
    resolve: {
      post: postResolver,
    },
  },
];