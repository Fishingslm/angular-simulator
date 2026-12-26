import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, Observable, of } from 'rxjs';
import { IPost } from '../interfaces/IPost';
import { PostService } from '../services/post.service';

export const postResolver: ResolveFn<IPost | null> = (
  route: ActivatedRouteSnapshot,
): Observable<IPost | null> => {
  const postService: PostService = inject(PostService);
  const id: number = Number(route.paramMap.get('id'));

  if (!Number.isSafeInteger(id) || id < 1) {
    return of(null);
  }

  return postService.getPostById(id).pipe(
    catchError((): Observable<null> => of(null)),
  );
};