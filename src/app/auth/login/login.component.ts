import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-left">
        <div class="brand">
          <h1>🏛️ VenueOS</h1>
        </div>
        <p class="brand-tagline">Convention hall management — simplified.</p>
        <ul class="features">
          <li>📅 Smart booking & scheduling</li>
          <li>📦 Inventory management</li>
          <li>📊 Revenue analytics</li>
          <li>🎁 Package plans for clients</li>
        </ul>
      </div>
      <div class="auth-right">
        <div class="form-card">
          <h2>Welcome back</h2>
          <p class="sub">Sign in to your account</p>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="field">
              <label>Email address</label>
              <input type="email" formControlName="email" placeholder="admin@venueos.com" />
            </div>
            <div class="field">
              <label>Password</label>
              <input type="password" formControlName="password" placeholder="••••••••" />
            </div>
            <div class="error-banner" *ngIf="errorMsg">{{ errorMsg }}</div>
            <button type="submit" class="btn-primary" [disabled]="loading">
              {{ loading ? 'Signing in...' : 'Sign in' }}
            </button>
          </form>
          <p class="switch-link">Don't have an account? <a routerLink="/auth/register">Create one</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; min-height: 100vh; font-family: 'Segoe UI', sans-serif; }
    .auth-left { flex: 1; background: #042C53; color: white; padding: 3rem; display: flex; flex-direction: column; justify-content: center; }
    .brand h1 { font-size: 2rem; font-weight: 600; margin: 0 0 1rem; }
    .brand-tagline { color: #85B7EB; font-size: 1.1rem; margin-bottom: 2rem; }
    .features { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 12px; }
    .features li { color: #B5D4F4; font-size: 1rem; }
    .auth-right { flex: 1.3; background: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    .form-card { background: white; border-radius: 16px; padding: 2.5rem; width: 100%; max-width: 420px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    h2 { font-size: 1.6rem; font-weight: 600; color: #1a1a2e; margin-bottom: 4px; }
    .sub { color: #64748b; margin-bottom: 1.5rem; }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem; }
    label { font-size: 0.85rem; font-weight: 500; color: #374151; }
    input { padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.95rem; outline: none; }
    input:focus { border-color: #185FA5; }
    .error-banner { background: #FCEBEB; color: #A32D2D; padding: 10px 14px; border-radius: 8px; font-size: 0.9rem; margin-bottom: 1rem; }
    .btn-primary { width: 100%; padding: 12px; background: #042C53; color: white; border: none; border-radius: 8px; font-size: 1rem; font-weight: 500; cursor: pointer; margin-top: 8px; }
    .btn-primary:hover { background: #0C447C; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .switch-link { text-align: center; margin-top: 1.2rem; font-size: 0.9rem; color: #64748b; }
    .switch-link a { color: #185FA5; font-weight: 500; text-decoration: none; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.authService.login(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => { this.errorMsg = err.error?.message || 'Invalid email or password'; this.loading = false; }
    });
  }
}