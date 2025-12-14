import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environment/environment';
import { Auth } from './auth';
import { LoginPayload } from './api';

@Injectable({
  providedIn: 'root',
})
export class AdminApi {
  private readonly base = `${environment.apiBase}/admin`;

  constructor(private http: HttpClient, private auth: Auth) {}

  private url(path: string): string {
    return `${this.base}${path}`;
  }

  login<T extends { token?: string } = { token: string }>(
    payload: LoginPayload
  ): Observable<T> {
    return this.http.post<T>(this.url('/login'), payload).pipe(
      tap((res) => {
        const token = (res as { token?: string }).token;
        if (token) {
          this.auth.setToken(token);
        }
      })
    );
  }

  logout(): Observable<unknown> {
    return this.http.post(this.url('/logout'), {}).pipe(
      tap(() => this.auth.clear())
    );
  }

  me<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/me'));
  }

  // Alias for consistency
  pending<T = unknown>(): Observable<T> {
    return this.pendingStories<T>();
  }

  pendingStories<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/stories/pending'));
  }

  approveStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/stories/${id}/approve`), {});
  }

  rejectStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/stories/${id}/reject`), {});
  }

  featured<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/featured'));
  }

  featureStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url('/featured'), { id });
  }

  unfeatureStory<T = unknown>(id: number | string): Observable<T> {
    return this.http.delete<T>(this.url(`/featured/${id}`));
  }

  reports<T = unknown>(): Observable<T> {
    return this.http.get<T>(this.url('/reports'));
  }

  resolveReport<T = unknown>(id: number | string): Observable<T> {
    return this.http.post<T>(this.url(`/reports/${id}/resolve`), {});
  }
}
