import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; venueName?: string; role: string; }
export interface AuthResponse { token: string; email: string; firstName: string; lastName: string; role: string; userId: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getUserFromStorage());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => this.storeUser(response))
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => this.storeUser(response))
    );
  }

  logout(): void {
    localStorage.removeItem('venueos_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  get isLoggedIn(): boolean { return !!this.currentUserSubject.value; }
  get currentUser(): AuthResponse | null { return this.currentUserSubject.value; }
  get token(): string | null { return this.currentUser?.token ?? null; }
  get role(): string | null { return this.currentUser?.role ?? null; }

  private storeUser(user: AuthResponse): void {
    localStorage.setItem('venueos_user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private getUserFromStorage(): AuthResponse | null {
    const stored = localStorage.getItem('venueos_user');
    return stored ? JSON.parse(stored) : null;
  }
}