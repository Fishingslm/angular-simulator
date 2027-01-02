import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { finalize } from 'rxjs';
import { MessageService } from '../../../../services/message.service';
import { AuthService } from '../../services/auth.service';
import { ILoginRequest } from '../../interfaces/ILoginRequest';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputTextModule, ButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {

  private readonly authService: AuthService = inject(AuthService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly router: Router = inject(Router);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  isSubmitting: boolean = false;

  readonly loginForm: FormGroup<{
    username: FormControl<string>;
    password: FormControl<string>;
  }> = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  login(): void {
    if (this.loginForm.invalid || this.isSubmitting) {
      return;
    }

    const data: ILoginRequest = this.loginForm.getRawValue();
    data.username = data.username.trim();
    this.isSubmitting = true;

    this.authService.login(data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize((): void => {
          this.isSubmitting = false;
        }),
      )
      .subscribe({
        next: (): void => {
          this.router.navigate(['/']);
        },
        error: (error: HttpErrorResponse): void => {
          if (error.status === 400 || error.status === 401) {
            this.messageService.showError('Неверный логин или пароль.');
          } else if (error.status < 500) {
            this.messageService.showError('Не удалось войти. Попробуйте ещё раз.');
          }
        },
      });
  }

}
