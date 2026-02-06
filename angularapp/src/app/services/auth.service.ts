import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';
import { environment } from '../environments/environment';
import { LoggerService } from './logger.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private logger: LoggerService) {}

  register(request: RegisterRequest): Observable<AuthResponse> {
    this.logger.info('AuthService', `Registering user: ${request.username}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => this.storeUser(response))
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    this.logger.info('AuthService', `Login request for: ${request.username}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => this.storeUser(response))
    );
  }

  logout(): void {
    this.logger.info('AuthService', `User logging out: ${this.getUsername()}`);
    sessionStorage.removeItem('auth');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    const user = this.getStoredUser();
    return user ? user.token : null;
  }

  getRole(): string | null {
    const user = this.getStoredUser();
    return user ? user.role : null;
  }

  getUsername(): string | null {
    const user = this.getStoredUser();
    return user ? user.username : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  private storeUser(response: AuthResponse): void {
    this.logger.info('AuthService', `Storing auth session`, { username: response.username, role: response.role, tokenPresent: !!response.token });
    sessionStorage.setItem('auth', JSON.stringify(response));
    this.currentUserSubject.next(response);
  }

  private getStoredUser(): AuthResponse | null {
    const stored = sessionStorage.getItem('auth');
    if (stored) {
      const user = JSON.parse(stored);
      return user;
    }
    return null;
  }
}
