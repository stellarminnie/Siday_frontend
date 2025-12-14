import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environment/environment';
import { Auth } from './auth';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  password: string;
  password_confirmation?: string;
}

@Injectable({
  providedIn: 'root',
})
export class Api {
  private readonly base = environment.apiBase;

  constructor(private http: HttpClient, private auth: Auth) {}

  private url(path: string): string {
    return `${this.base}${path}`;
  }

  // Auth
  register(payload: RegisterPayload): Observable<unknown> {
    return this.http.post(this.url('/auth/register'), payload);
  }

  login<T extends { token?: string } = { token: string }>(
    payload: LoginPayload
  ): Observable<T> {
    return this.http.post<T>(this.url('/auth/login'), payload).pipe(
      tap((res) => {
        const token = (res as { token?: string }).token;
        if (token) {
          this.auth.setToken(token);
        }
      })
    );
  }

  forgotPassword(payload: ForgotPasswordPayload): Observable<unknown> {
    return this.http.post(this.url('/auth/forgot-password'), payload);
  }

  resetPassword(payload: ResetPasswordPayload): Observable<unknown> {
    return this.http.post(this.url('/auth/reset-password'), payload);
  }

  logout(): Observable<unknown> {
    return this.http.post(this.url('/auth/logout'), {}).pipe(
      tap(() => this.auth.clear())
    );
  }

  me<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/auth/me'));
  }

  // Landing & home feeds
  landingFeatured<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/landing/featured'));
  }

  landingTrending<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/landing/trending'));
  }

  landingLatest<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/landing/latest'));
  }

  homeFeatured<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/home/featured'));
  }

  homeTrending<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/home/trending'));
  }

  homeLatest<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/home/latest'));
  }

  homeSearch<T = unknown>(query: string): Observable<T> {
    const params = new HttpParams().set('q', query);
    return this.http.get<T>(this.url('/home/search'), { params });
  }

  // Stories & chapters
  story<T = unknown>(id: number | string): Observable<T> {
    return this.http.get<T>(this.url(`/stories/${id}`));
  }

  storyChapters<T = unknown>(id: number | string): Observable<T> {
    return this.http.get<T>(this.url(`/stories/${id}/chapters`));
  }

  storyChapter<T = unknown>(id: number | string, chapterId: number | string): Observable<T> {
    return this.http.get<T>(this.url(`/stories/${id}/chapters/${chapterId}`));
  }

  rateStory<T = unknown>(id: number | string, rating: number): Observable<T> {
    return this.http.post<T>(this.url(`/stories/${id}/rating`), { rating });
  }

  reviews<T = unknown>(id: number | string): Observable<T> {
    return this.http.get<T>(this.url(`/stories/${id}/reviews`));
  }

  // Comments
  comments<T = unknown>(storyId: number | string): Observable<T> {
    return this.http.get<T>(this.url(`/stories/${storyId}/comments`));
  }

  addComment<T = unknown>(
    storyId: number | string,
    payload: { body: string; parent_id?: number | string }
  ): Observable<T> {
    return this.http.post<T>(this.url(`/stories/${storyId}/comments`), payload);
  }

  likeComment<T = unknown>(commentId: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/comments/${commentId}/like`), {});
  }

  unlikeComment<T = unknown>(commentId: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/comments/${commentId}/unlike`), {});
  }

  reportComment<T = unknown>(
    commentId: number | string,
    payload: { reason?: string } = {}
  ): Observable<T> {
    return this.http.post<T>(this.url(`/comments/${commentId}/report`), payload);
  }

  // Library
  library<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/library'));
  }

  librarySearch<T = unknown>(query: string): Observable<T> {
    const params = new HttpParams().set('q', query);
    return this.http.get<T>(this.url('/library/search'), { params });
  }

  addToLibrary<T = unknown>(storyId: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/stories/${storyId}/library`), {});
  }

  removeFromLibrary<T = unknown>(storyId: number | string): Observable<T> {
    return this.http.delete<T>(this.url(`/stories/${storyId}/library`));
  }

  // Author routes
  createStory<T = unknown>(payload: Record<string, unknown>): Observable<T> {
    return this.http.post<T>(this.url('/author/stories'), payload);
  }

  updateStory<T = unknown>(
    id: number | string,
    payload: Record<string, unknown>
  ): Observable<T> {
    return this.http.put<T>(this.url(`/author/stories/${id}`), payload);
  }

  deleteStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.delete<T>(this.url(`/author/stories/${id}`));
  }

  uploadStoryCover<T = unknown>(id: number | string, file: File): Observable<T> {
    const form = new FormData();
    form.append('cover', file);
    return this.http.post<T>(this.url(`/author/stories/${id}/cover`), form);
  }

  createChapter<T = unknown>(
    storyId: number | string,
    payload: Record<string, unknown>
  ): Observable<T> {
    return this.http.post<T>(this.url(`/author/stories/${storyId}/chapters`), payload);
  }

  updateChapter<T = unknown>(
    storyId: number | string,
    chapterId: number | string,
    payload: Record<string, unknown>
  ): Observable<T> {
    return this.http.put<T>(this.url(`/author/stories/${storyId}/chapters/${chapterId}`), payload);
  }

  deleteChapter<T = unknown>(
    storyId: number | string,
    chapterId: number | string
  ): Observable<T> {
    return this.http.delete<T>(this.url(`/author/stories/${storyId}/chapters/${chapterId}`));
  }

  publishStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/author/stories/${id}/publish`), {});
  }

  saveDraft<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/author/stories/${id}/draft`), {});
  }
}
