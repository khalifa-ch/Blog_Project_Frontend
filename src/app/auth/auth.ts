import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentUser = signal<any>(null);
  private isAuthenticated = signal<boolean>(false);

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object  // ← Ajout pour SSR
  ) {
    this.checkStoredAuth();
  }

  // Signals publics (lecture seule)
  user = this.currentUser.asReadonly();
  isLoggedIn = this.isAuthenticated.asReadonly();

  // POST /api/login
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/login`, { email, password }).pipe(
      tap((response: any) => {
        // Format Laravel: { user: {...}, access_token: "...", token_type: "Bearer" }
        this.handleAuthSuccess(response.user, response.access_token);
      })
    );
  }

  // POST /api/register
  register(
    name: string,
    email: string,
    password: string,
    password_confirmation: string
  ): Observable<any> {
    return this.http
      .post(`${environment.apiUrl}/register`, {
        name,
        email,
        password,
        password_confirmation,
      })
      .pipe(
        tap((response: any) => {
          // Format Laravel: { user: {...}, access_token: "...", token_type: "Bearer" }
          this.handleAuthSuccess(response.user, response.access_token);
        })
      );
  }

  // POST /api/logout (avec token)
  logout(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/logout`, {}).pipe(
      tap(() => {
        this.clearAuth();
      })
    );
  }

  // GET /api/user (récupérer l'utilisateur connecté)
  getCurrentUser(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/user`);
  }

  private handleAuthSuccess(user: any, token: string): void {
    if (isPlatformBrowser(this.platformId)) {  // ← Vérification SSR
      localStorage.setItem('access_token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
    this.currentUser.set(user);
    this.isAuthenticated.set(true);
  }

  private clearAuth(): void {
    if (isPlatformBrowser(this.platformId)) {  // ← Vérification SSR
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  private checkStoredAuth(): void {
    if (isPlatformBrowser(this.platformId)) {  // ← Vérification SSR
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');

      if (token && user) {
        this.currentUser.set(JSON.parse(user));
        this.isAuthenticated.set(true);
      }
    }
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {  // ← Vérification SSR
      return localStorage.getItem('access_token');
    }
    return null;
  }
}