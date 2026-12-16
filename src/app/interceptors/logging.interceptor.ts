import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const startedAt: number = performance.now();
  const requestInfo: string = `${req.method} ${req.urlWithParams}`;

  return next(req).pipe(
    tap({
      next: (event: HttpEvent<unknown>): void => {
        if (event instanceof HttpResponse) {
          const duration: number = Math.round(performance.now() - startedAt);

          console.log(`${requestInfo} ${event.status} ${duration} мс`);
        }
      },
      error: (error: HttpErrorResponse): void => {
        const duration: number = Math.round(performance.now() - startedAt);

        console.error(`${requestInfo} ошибка ${error.status} ${duration} мс`);
      },
    }),
  );
};
