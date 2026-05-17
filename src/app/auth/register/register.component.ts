import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-left">
        <h1>🏛️ VenueOS</h1>
        <p class="brand-tagline">Join venue managers using VenueOS.</p>
        <ul class="features">
          <li>🔐 Role-based access control</li>
          <li>📈 Real-time occupancy tracking</li>
          <li>🔔 Booking alerts and reminders</li>
          <li>🧾 Auto-generate invoices</li>
        </ul>
      </div>
      <div class="auth-right">
        <div class="form-card">
          <h2>Create account</h2>
          <p class="sub">Set up your venue management workspace</p>
          <form [formGroup]="form" (ngSubmit)="submitForm()">
            <div class="row">
              <div class="field">
                <label>First name</label>
                <input type="text" formControlName="firstName" placeholder="Arjun" />
              </div>
              <div class="field">
                <label>Last name</label>
                <input type="text" formControlName="lastName" placeholder="Sharma" />
              </div>
            </div>
            <div class="field">
              <label>Email address</label>
              <input type="email" formControlName="email" placeholder="arjun@venueos.com" />
            </div>
            <div class="field">
              <label>Venue name</label>
              <input type="text" formControlName="venueName" placeholder="Grand Convention Centre" />
            </div>
            <div class="row">
              <div class="field">
                <label>Password</label>
                <input type="password" formControlName="password" placeholder="••••••••" />
              </div>
              <div class="field">
                <label>Confirm password</label>
                <input type="password" formControlName="confirmPassword" placeholder="••••••••" />
              </div>
            </div>
            <div class="field">
              <label>Role</label>
              <select formControlName="role">
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="STAFF">Staff</option>
              </select>
            </div>
            <div class="error-banner" *ngIf="errorMsg">{{ errorMsg }}</div>
            <button type="submit" class="btn-primary" [disabled]="loading">
              {{ loading ? 'Creating account...' : 'Create account' }}
            </button>
          </form>
          <p class="switch-link">Already have an account? <a routerLink="/auth/login">Sign in</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; min-height: 100vh; font-family: 'Segoe UI', sans-serif; }
    .auth-left { flex: 1; background: #042C53; color: white; padding: 3rem; display: flex; flex-direction: column; justify-content: center; }
    .auth-left h1 { font-size: 2rem; font-weight: 600; margin: 0 0 1rem; }
    .brand-tagline { color: #85B7EB; font-size: 1.1rem; margin-bottom: 2rem; }
    .features { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 12px; }
    .features li { color: #B5D4F4; font-size: 1rem; }
    .auth-right { flex: 1.3; background: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    .form-card { background: white; border-radius: 16px; padding: 2.5rem; width: 100%; max-width: 480px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    h2 { font-size: 1.5rem; font-weight: 600; color: #1a1a2e; margin-bottom: 4px; }
    .sub { color: #64748b; margin-bottom: 1.5rem; font-size: 0.95rem; }
    .row { display: flex; gap: 12px; }
    .row .field { flex: 1; }
    .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 0.85rem; }
    label { font-size: 0.83rem; font-weight: 500; color: #374151; }
    input, select { padding: 9px 13px; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.93rem; outline: none; }
    input:focus, select:focus { border-color: #185FA5; }
    .error-banner { background: #FCEBEB; color: #A32D2D; padding: 10px 14px; border-radius: 8px; font-size: 0.9rem; margin-bottom: 0.75rem; }
    .btn-primary { width: 100%; padding: 11px; background: #042C53; color: white; border: none; border-radius: 8px; font-size: 0.97rem; font-weight: 500; cursor: pointer; margin-top: 6px; }
    .btn-primary:hover { background: #0C447C; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .switch-link { text-align: center; margin-top: 1rem; font-size: 0.88rem; color: #64748b; }
    .switch-link a { color: #185FA5; font-weight: 500; text-decoration: none; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      venueName: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: ['ADMIN', Validators.required]
    });
  }

  submitForm(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const val = this.form.value;
    if (val.password !== val.confirmPassword) {
      this.errorMsg = 'Passwords do not match';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    const payload = {
      firstName: val.firstName,
      lastName: val.lastName,
      email: val.email,
      venueName: val.venueName,
      password: val.password,
      role: val.role
    };
    this.authService.register(payload).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err: any) => {
        this.errorMsg = err.error?.message || 'Registration failed';
        this.loading = false;
      }
    });
  }
}