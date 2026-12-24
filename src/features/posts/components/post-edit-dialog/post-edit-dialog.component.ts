import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { IPost } from '../../interfaces/IPost';
import { PostUpdatePayload } from '../../interfaces/post-payloads';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-post-edit-dialog',
  imports: [ReactiveFormsModule, InputTextModule, ButtonModule],
  templateUrl: './post-edit-dialog.component.html',
  styleUrl: './post-edit-dialog.component.scss',
})
export class PostEditDialogComponent {

  private readonly config: DynamicDialogConfig<IPost> = inject(DynamicDialogConfig);
  private readonly dialogRef: DynamicDialogRef = inject(DynamicDialogRef);

  readonly editForm: FormGroup<{
    title: FormControl<string>;
    tags: FormControl<string>;
    views: FormControl<number | null>;
  }> = new FormGroup({
    title: new FormControl(this.config.data?.title ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    tags: new FormControl(this.config.data?.tags.join(', ') ?? '', {
      nonNullable: true,
    }),
    views: new FormControl(this.config.data?.views ?? null, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/),
    ]),
  });

  savePost(): void {
    const { title, tags, views } = this.editForm.getRawValue();

    if (this.editForm.invalid || views === null) {
      return;
    }

    const changes: PostUpdatePayload = {
      title: title.trim(),
      tags: tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== ''),
      views,
    };

    this.dialogRef.close(changes);
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
