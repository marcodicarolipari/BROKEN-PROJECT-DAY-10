import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h2>Accedi a LipariBank</h2>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              data-testid="email-input"
              placeholder="mario.rossi@example.com"
            />
            @if (email?.invalid && email?.touched) {
              <span class="error" data-testid="email-error">
                Email non valida
              </span>
            }
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              data-testid="password-input"
              placeholder="••••••••"
            />
            @if (password?.invalid && password?.touched) {
              <span class="error" data-testid="password-error">
                Password obbligatoria
              </span>
            }
          </div>

          @if (errorMessage) {
            <div class="error-banner" data-testid="error-banner">
              {{ errorMessage }}
            </div>
          }

          <button
            type="submit"
            data-testid="submit-btn"
            [disabled]="loginForm.invalid || isSubmitting"
          >
            @if (isSubmitting) {
              Accesso in corso...
            } @else {
              Accedi
            }
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .login-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: calc(100vh - 64px);
        padding: 24px;
      }
      .login-card {
        background: white;
        border-radius: 8px;
        padding: 40px;
        width: 100%;
        max-width: 400px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      }
      h2 {
        color: #1a3a6b;
        margin-bottom: 24px;
        font-size: 1.5rem;
      }
      .form-group {
        margin-bottom: 16px;
      }
      label {
        display: block;
        margin-bottom: 4px;
        font-weight: 500;
        color: #555;
      }
      input {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 1rem;
      }
      .error {
        color: #e53e3e;
        font-size: 0.75rem;
        margin-top: 4px;
        display: block;
      }
      .error-banner {
        background: #fee2e2;
        color: #c53030;
        padding: 12px;
        border-radius: 4px;
        margin-bottom: 16px;
        font-size: 0.875rem;
      }
      button {
        width: 100%;
        padding: 12px;
        background: #1a3a6b;
        color: white;
        border: none;
        border-radius: 4px;
        font-size: 1rem;
        cursor: pointer;
        transition: background 0.2s;
      }
      button:disabled {
        background: #9ab;
        cursor: not-allowed;
      }
    `,
  ],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  isSubmitting = false;
  errorMessage = '';

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: () => {
        this.isSubmitting = false;
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage =
          err?.error?.message ?? 'Credenziali non valide. Riprova.';
      },
    });
  }
}
