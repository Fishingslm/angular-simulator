import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IPost } from '../interfaces/IPost';
import { IPostResponse } from '../interfaces/IPostResponse';
import { PostCreatePayload, PostUpdatePayload } from '../interfaces/post-payloads';

@Injectable({
  providedIn: 'root',
})
export class PostApiService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly postsUrl: string = 'https://dummyjson.com/posts';

  getPosts(limit: number, skip: number): Observable<IPostResponse> {
    return this.http.get<IPostResponse>(this.postsUrl, {
      params: { limit, skip },
    });
  }

  getPostById(id: number): Observable<IPost> {
    return this.http.get<IPost>(`${this.postsUrl}/${id}`);
  }

  createPost(post: PostCreatePayload): Observable<IPost> {
    return this.http.post<IPost>(`${this.postsUrl}/add`, post);
  }

  updatePost(id: number, changes: PostUpdatePayload): Observable<IPost> {
    return this.http.patch<IPost>(`${this.postsUrl}/${id}`, changes);
  }

  deletePost(id: number): Observable<IPost> {
    return this.http.delete<IPost>(`${this.postsUrl}/${id}`);
  }

}