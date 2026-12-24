import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Observable } from 'rxjs';
import { IPost } from '../interfaces/IPost';
import { PostService } from '../services/post.service';

export const postResolver: ResolveFn<IPost> = (
  route: ActivatedRouteSnapshot,
): Observable<IPost> => {
  const postService: PostService = inject(PostService);
  const id: number = Number(route.paramMap.get('id'));

  return postService.getPostById(id);
};
