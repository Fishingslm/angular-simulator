import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { PostCreatePayload } from '../../interfaces/post-payloads';
import { PostService } from '../../services/post.service';

@Component({
  selector: 'app-post-create',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule, TextareaModule],
  templateUrl: './post-create.component.html',
  styleUrl: './post-create.component.scss',
})
export class PostCreateComponent {

  private readonly postService: PostService = inject(PostService);
  private readonly router: Router = inject(Router);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  isSubmitting: boolean = false;

  readonly createForm: FormGroup<{
    title: FormControl<string>;
    body: FormControl<string>;
    tags: FormControl<string>;
    userId: FormControl<number | null>;
    views: FormControl<number | null>;
    reactions: FormGroup<{
      likes: FormControl<number | null>;
      dislikes: FormControl<number | null>;
    }>;
  }> = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    body: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    tags: new FormControl('', { nonNullable: true }),
    userId: this.createNumberControl(null, 1),
    views: this.createNumberControl(0, 0),
    reactions: new FormGroup({
      likes: this.createNumberControl(0, 0),
      dislikes: this.createNumberControl(0, 0),
    }),
  });

  createPost(): void {
    if (this.createForm.invalid || this.isSubmitting) {
      return;
    }

    const { title, body, tags, userId, views, reactions } = this.createForm.getRawValue();
    const { likes, dislikes } = reactions;

    if (userId === null || views === null || likes === null || dislikes === null) {
      return;
    }

    const post: PostCreatePayload = {
      title: title.trim(),
      body: body.trim(),
      tags: tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== ''),
      userId,
      views,
      reactions: { likes, dislikes },
    };

    this.isSubmitting = true;

    this.postService.createPost(post)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.router.navigate(['/posts']);
        },
        error: (): void => {
          this.isSubmitting = false;
        },
      });
  }

  private createNumberControl(value: number | null, min: number): FormControl<number | null> {
    return new FormControl<number | null>(value, [
      Validators.required,
      Validators.min(min),
      Validators.pattern(/^\d+$/),
    ]);
  }

}
