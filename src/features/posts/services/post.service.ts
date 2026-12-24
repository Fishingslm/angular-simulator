import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, defer, finalize, throwError } from 'rxjs';
import { LoaderService } from '../../../services/loader.service';
import { MessageService } from '../../../services/message.service';
import { IPost } from '../interfaces/IPost';
import { IPostResponse } from '../interfaces/IPostResponse';
import { PostCreatePayload, PostUpdatePayload } from '../interfaces/post-payloads';
import { PostApiService } from './post-api.service';

@Injectable({
  providedIn: 'root',
})
export class PostService {

  private readonly postApiService: PostApiService = inject(PostApiService);
  private readonly loaderService: LoaderService = inject(LoaderService);
  private readonly messageService: MessageService = inject(MessageService);
  private activeRequests: number = 0;

  getPosts(limit: number, skip: number): Observable<IPostResponse> {
    return this.handleRequest(
      this.postApiService.getPosts(limit, skip),
      'Не удалось загрузить список постов.',
    );
  }

  getPostById(id: number): Observable<IPost> {
    return this.handleRequest(
      this.postApiService.getPostById(id),
      'Не удалось загрузить пост.',
    );
  }

  createPost(post: PostCreatePayload): Observable<IPost> {
    return this.handleRequest(
      this.postApiService.createPost(post),
      'Не удалось создать пост.',
    );
  }

  updatePost(id: number, changes: PostUpdatePayload): Observable<IPost> {
    return this.handleRequest(
      this.postApiService.updatePost(id, changes),
      'Не удалось сохранить изменения.',
    );
  }

  deletePost(id: number): Observable<IPost> {
    return this.handleRequest(
      this.postApiService.deletePost(id),
      'Не удалось удалить пост.',
    );
  }

  private handleRequest<T>(request$: Observable<T>, errorMessage: string): Observable<T> {
    return defer((): Observable<T> => {
      this.activeRequests++;

      if (this.activeRequests === 1) {
        this.loaderService.showLoader();
      }

      return request$;
    }).pipe(
      catchError((error: HttpErrorResponse): Observable<never> => {
        if (error.status < 500) {
          this.messageService.showError(errorMessage);
        }

        return throwError(() => error);
      }),
      finalize((): void => {
        this.activeRequests--;

        if (this.activeRequests === 0) {
          this.loaderService.hideLoader();
        }
      }),
    );
  }

}