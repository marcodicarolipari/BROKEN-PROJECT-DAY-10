import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  login(email: string, password: string): Observable<LoginResponse> {
    const payload: LoginRequest = { email, password };

    return this.http.post<LoginResponse>('/api/auth/login', payload).pipe(
      tap((response) => {
        // Salva il token (in produzione usare un token storage sicuro)
        sessionStorage.setItem('auth_token', response.token);
        sessionStorage.setItem('user_id', response.userId);

        // Naviga alla dashboard dopo login
        this.router.navigate(['/dashboard']);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('user_id');
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!sessionStorage.getItem('auth_token');
  }

  getToken(): string | null {
    return sessionStorage.getItem('auth_token');
  }
}
