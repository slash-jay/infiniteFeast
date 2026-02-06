import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { LoggerService } from '../../../services/logger.service';
import { LoginRequest } from '../../../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginRequest: LoginRequest = { username: '', password: '' };
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private logger: LoggerService
  ) {}

  onLogin(): void {
    this.loading = true;
    this.errorMessage = '';
    this.logger.info('LoginComponent', `Login attempt for: ${this.loginRequest.username}`);
    this.authService.login(this.loginRequest).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.logger.info('LoginComponent', `Login successful: ${response.username}, role: ${response.role}`);
        if (response.role === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/user/menu']);
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.logger.error('LoginComponent', `Login failed: ${err.status}`, err.error);
        this.errorMessage = err.error?.message || 'Invalid username or password';
      }
    });
  }
}
