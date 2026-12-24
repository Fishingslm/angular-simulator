import { Component, DestroyRef, inject, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { IPost } from '../../interfaces/IPost';
import { IPostResponse } from '../../interfaces/IPostResponse';
import { PostService } from '../../services/post.service';
import { SkeletonModule } from 'primeng/skeleton';
import { finalize, Subscription } from 'rxjs';
import { MenuItem } from 'primeng/api';
import { ContextMenuModule } from 'primeng/contextmenu';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { PostEditDialogComponent } from '../post-edit-dialog/post-edit-dialog.component';
import { PostUpdatePayload } from '../../interfaces/post-payloads';

@Component({
  selector: 'app-posts',
  imports: [
    TableModule,
    SkeletonModule,
    ContextMenuModule,
    RouterLink,
    ButtonModule,
  ],
  providers: [DialogService],
  templateUrl: './posts.component.html',
  styleUrl: './posts.component.scss',
})
export class PostsComponent implements OnDestroy {

  private readonly dialogService: DialogService = inject(DialogService);
  private readonly router: Router = inject(Router);
  private readonly postService: PostService = inject(PostService);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private editDialogRef: DynamicDialogRef<PostEditDialogComponent> | null = null;
  private loadTimeoutId: number | undefined;
  private postsSubscription: Subscription | undefined;

  posts: IPost[] = [];
  first: number = 0;
  rows: number = 10;
  totalRecords: number = 0;
  skeletonRows: null[] = [];
  selectedPost: IPost | null = null;

  readonly menuItems: MenuItem[] = [
    {
      label: 'Просмотреть',
      command: (): void => this.viewPost(this.selectedPost),
    },
    {
      label: 'Редактировать',
      command: (): void => this.editPost(this.selectedPost),
    },
    {
      label: 'Удалить',
      command: (): void => this.deletePost(this.selectedPost),
    },
  ];

  ngOnDestroy(): void {
    window.clearTimeout(this.loadTimeoutId);
    this.editDialogRef?.destroy();
  }

  viewPost(post: IPost | null): void {
    if (!post) {
      return;
    }

    this.router.navigate(['/posts', post.id]);
  }

  loadPosts(event: TableLazyLoadEvent): void {
    const limit: number = event.rows ?? this.rows;
    const skip: number = event.first ?? 0;

    this.first = skip;
    this.rows = limit;

    window.clearTimeout(this.loadTimeoutId);
    this.postsSubscription?.unsubscribe();

    this.loadTimeoutId = window.setTimeout((): void => {
      this.skeletonRows = new Array<null>(limit).fill(null);

      this.postsSubscription = this.postService.getPosts(limit, skip)
        .pipe(
          takeUntilDestroyed(this.destroyRef),
          finalize((): void => {
            this.skeletonRows = [];
          }),
        )
        .subscribe({
          next: (response: IPostResponse): void => {
            this.posts = response.posts;
            this.totalRecords = response.total;
          },
          error: (): void => {
            this.posts = [];
          },
        });
    }, 0);
  }

  private editPost(post: IPost | null): void {
    if (!post) {
      return;
    }

    this.editDialogRef = this.dialogService.open(PostEditDialogComponent, {
      header: 'Редактирование поста',
      width: 'min(520px, 94vw)',
      modal: true,
      closable: true,
      closeOnEscape: true,
      data: post,
    });

    this.editDialogRef?.onClose
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((changes: PostUpdatePayload | undefined): void => {
        this.editDialogRef = null;

        if (changes) {
          this.updatePost(post.id, changes);
        }
      });
  }

  private updatePost(id: number, changes: PostUpdatePayload): void {
    this.postService.updatePost(id, changes)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedPost: IPost): void => {
          this.posts = this.posts.map((post: IPost): IPost =>
            post.id === id ? { ...post, ...changes, ...updatedPost } : post,
          );
        },
        error: (): void => {
          this.selectedPost = null;
        },
      });
  }

  private deletePost(post: IPost | null): void {
    if (!post) {
      return;
    }

    this.postService.deletePost(post.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.posts = this.posts.filter((item: IPost) => item.id !== post.id);
          this.totalRecords--;
          this.selectedPost = null;
        },
        error: (): void => {
          this.selectedPost = null;
        },
      });
  }

}