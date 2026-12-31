import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AsyncSubject,
  BehaviorSubject,
  Observable,
  catchError,
  finalize,
  of,
  tap,
  throwError,
} from 'rxjs';
import { IAuth } from '../interfaces/IAuth';
import { IAuthTokens } from '../interfaces/IAuthTokens';
import { IAuthUser } from '../interfaces/IAuthUser';
import { ILoginRequest } from '../interfaces/ILoginRequest';
import { StorageService } from '../../../services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly storageService: StorageService = inject(StorageService);
  private readonly authUrl: string = 'https://dummyjson.com/auth';
  private readonly AUTH_STORAGE_KEY: string = 'authTokens';

  private lastRefresh: { previous: string; current: string } | null = null;
  private refreshSubject: AsyncSubject<IAuthTokens> | null = null;

  private readonly currentUserSubject: BehaviorSubject<IAuthUser | null> =
    new BehaviorSubject<IAuthUser | null>(null);

  readonly currentUser$: Observable<IAuthUser | null> =
    this.currentUserSubject.asObservable();

  login(data: ILoginRequest): Observable<IAuth> {
    return this.http.post<IAuth>(`${this.authUrl}/login`, data).pipe(
      tap((response: IAuth): void => {
        const { accessToken, refreshToken, ...user } = response;

        this.lastRefresh = null;
        this.refreshSubject = null;
        this.setTokens({ accessToken, refreshToken });
        this.currentUserSubject.next(user);
      }),
    );
  }

  restoreUser(): Observable<IAuthUser | null> {
    if (!this.getTokens()?.accessToken) {
      return of(null);
    }

    return this.http.get<IAuthUser>(`${this.authUrl}/me`).pipe(
      catchError((error: HttpErrorResponse): Observable<null> => {
        if (error.status === 401) {
          this.logout();
        }

        return of(null);
      }),
      tap((user: IAuthUser | null): void => {
        this.currentUserSubject.next(user);
      }),
    );
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getRefreshedAccessToken(previousToken: string): string | null {
    if (
      this.lastRefresh?.previous === previousToken &&
      this.lastRefresh.current === this.getTokens()?.accessToken
    ) {
      return this.lastRefresh.current;
    }

    return null;
  }

  refreshTokens(): Observable<IAuthTokens> {
    if (this.refreshSubject) {
      return this.refreshSubject.asObservable();
    }

    const savedTokens: IAuthTokens | null = this.getTokens();

    if (!savedTokens?.refreshToken) {
      return throwError(() => new Error('Нет токена обновления.'));
    }

    const refreshToken: string = savedTokens.refreshToken;

    const result: AsyncSubject<IAuthTokens> = new AsyncSubject<IAuthTokens>();
    this.refreshSubject = result;

    this.http.post<IAuthTokens>(`${this.authUrl}/refresh`, { refreshToken })
      .pipe(
        tap((tokens: IAuthTokens): void => {
          if (this.refreshSubject !== result || this.getTokens()?.refreshToken !== refreshToken) {
            throw new Error('Сессия изменилась.');
          }

          if (!tokens?.accessToken || !tokens.refreshToken) {
            throw new Error('Не удалось обновить токены.');
          }

          this.setTokens(tokens);
          this.lastRefresh = {
            previous: savedTokens.accessToken,
            current: tokens.accessToken,
          };
        }),
        finalize((): void => {
          if (this.refreshSubject === result) {
            this.refreshSubject = null;
          }
        }),
      )
      .subscribe(result);

    return result.asObservable();
  }

  getTokens(): IAuthTokens | null {
    try {
      return this.storageService.getItem<IAuthTokens>(this.AUTH_STORAGE_KEY);
    } catch {
      this.storageService.removeItem(this.AUTH_STORAGE_KEY);

      return null;
    }
  }

  logout(): void {
    this.lastRefresh = null;
    this.refreshSubject = null;
    this.storageService.removeItem(this.AUTH_STORAGE_KEY);
    this.currentUserSubject.next(null);
  }

  private setTokens(tokens: IAuthTokens): void {
    this.storageService.setItem<IAuthTokens>(this.AUTH_STORAGE_KEY, tokens);
  }

}
