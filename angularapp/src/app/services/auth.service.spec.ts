import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { LoggerService } from './logger.service';
import { AuthResponse } from '../models/user.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        LoggerService
      ]
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
    sessionStorage.clear();
  });

  afterEach(() => {
    httpTesting.verify();
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login and store auth in session', () => {
    const mockResponse: AuthResponse = { token: 'abc123', username: 'testuser', role: 'USER' };

    service.login({ username: 'testuser', password: 'pass' }).subscribe(response => {
      expect(response.username).toBe('testuser');
      expect(response.token).toBe('abc123');
    });

    const req = httpTesting.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    const stored = JSON.parse(sessionStorage.getItem('auth')!);
    expect(stored.username).toBe('testuser');
  });

  it('should register and store auth in session', () => {
    const mockResponse: AuthResponse = { token: 'def456', username: 'newuser', role: 'USER' };

    service.register({ username: 'newuser', email: 'new@test.com', password: 'pass123', role: 'USER' })
      .subscribe(response => {
        expect(response.username).toBe('newuser');
      });

    const req = httpTesting.expectOne('http://localhost:8080/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    const stored = JSON.parse(sessionStorage.getItem('auth')!);
    expect(stored.username).toBe('newuser');
  });

  it('should logout and clear session', () => {
    sessionStorage.setItem('auth', JSON.stringify({ token: 'tok', username: 'u', role: 'USER' }));

    service.logout();

    expect(sessionStorage.getItem('auth')).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should return token from session', () => {
    sessionStorage.setItem('auth', JSON.stringify({ token: 'mytoken', username: 'u', role: 'USER' }));
    // Re-instantiate to pick up session
    service = TestBed.inject(AuthService);
    expect(service.getToken()).toBe('mytoken');
  });

  it('should return null token when not logged in', () => {
    expect(service.getToken()).toBeNull();
  });

  it('should detect admin role', () => {
    sessionStorage.setItem('auth', JSON.stringify({ token: 't', username: 'admin', role: 'ADMIN' }));
    service = TestBed.inject(AuthService);
    expect(service.isAdmin()).toBeTrue();
  });

  it('should report not admin for user role', () => {
    sessionStorage.setItem('auth', JSON.stringify({ token: 't', username: 'user', role: 'USER' }));
    service = TestBed.inject(AuthService);
    expect(service.isAdmin()).toBeFalse();
  });

  it('should report logged in when token exists', () => {
    sessionStorage.setItem('auth', JSON.stringify({ token: 't', username: 'u', role: 'USER' }));
    service = TestBed.inject(AuthService);
    expect(service.isLoggedIn()).toBeTrue();
  });
});
