import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { IAuthTokens } from '../interfaces/IAuthTokens';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const apiUrl: string = 'https://dummyjson.com/';
  const url: string = req.url.split('?')[0];

  if (
    !url.startsWith(apiUrl) ||
    url === apiUrl + 'auth/login' ||
    url === apiUrl + 'auth/refresh'
  ) {
    return next(req);
  }

  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);
  const accessToken: string | undefined = authService.getTokens()?.accessToken;

  if (!accessToken) {
    return next(req);
  }

  const sendRequest = (token: string): Observable<HttpEvent<unknown>> => {
    const authRequest: HttpRequest<unknown> = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    return next(authRequest);
  };

  return sendRequest(accessToken).pipe(
    catchError((error: HttpErrorResponse): Observable<HttpEvent<unknown>> => {
      if (error.status !== 401) {
        return throwError(() => error);
      }

      if (authService.getTokens()?.accessToken !== accessToken) {
        const updatedToken: string | null = authService.getRefreshedAccessToken(accessToken);

        if (updatedToken) {
          return sendRequest(updatedToken);
        }

        return throwError(() => error);
      }

      return authService.refreshTokens().pipe(
        catchError((refreshError: unknown): Observable<never> => {
          if (authService.getTokens()?.accessToken === accessToken) {
            authService.logout();
            router.navigate(['/login']);
          }

          return throwError(() => refreshError);
        }),
        switchMap((tokens: IAuthTokens): Observable<HttpEvent<unknown>> =>
          sendRequest(tokens.accessToken),
        ),
      );
    }),
  );
};
