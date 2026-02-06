import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { RegisterRequest } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  registerRequest: RegisterRequest = { username: '', email: '', password: '', role: 'USER' };
  errorMessage = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onRegister(): void {
    this.loading = true;
    this.errorMessage = '';
    console.log('Register attempt:', this.registerRequest.username, this.registerRequest.role);
    this.authService.register(this.registerRequest).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('Register success:', { username: response.username, role: response.role, tokenPresent: !!response.token });
        console.log('SessionStorage after register:', sessionStorage.getItem('auth'));
        if (response.role === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/user/menu']);
        }
      },
      error: (err: any) => {
        this.loading = false;
        console.error('Register failed:', err.status, err.error);
        this.errorMessage = err.error?.message || err.error?.errors
          ? Object.values(err.error.errors).join(', ')
          : 'Registration failed';
      }
    });
  }
}
