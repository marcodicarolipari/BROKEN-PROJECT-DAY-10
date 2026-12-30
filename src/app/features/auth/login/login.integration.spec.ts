import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { Component } from '@angular/core';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({ standalone: true, template: '' })
class DashboardStubComponent {}

describe('LoginComponent — Integration Test', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'dashboard', component: DashboardStubComponent }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    router = TestBed.inject(Router);

    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('dovrebbe creare il componente con il form di login', () => {
    expect(component).toBeTruthy();
    expect(component.loginForm).toBeTruthy();
  });

  it('dovrebbe avere il form non valido se i campi sono vuoti', () => {
    expect(component.loginForm.invalid).toBeTrue();
  });

  it('dovrebbe mostrare errore per email non valida', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('non-una-email');
    emailControl?.markAsTouched();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('[data-testid="email-error"]');
    expect(errorEl).toBeTruthy();
  });

  it('dovrebbe navigare a /dashboard dopo login riuscito', async () => {
    // Compila il form
    component.loginForm.setValue({
      email: 'mario.rossi@liparibank.it',
      password: 'SecurePass123!',
    });
    fixture.detectChanges();

    // Simula il click sul pulsante submit
    const submitBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    submitBtn.click();
    fixture.detectChanges();

    // Risponde alla richiesta HTTP
    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'mario.rossi@liparibank.it',
      password: 'SecurePass123!',
    });

    req.flush({
      token: 'fake-jwt-token',
      userId: 'usr-123',
      email: 'mario.rossi@liparibank.it',
    });

    await fixture.whenStable();

    expect(router.url).toBe('/dashboard');
  });

  it('dovrebbe mostrare un messaggio di errore su credenziali errate', () => {
    component.loginForm.setValue({
      email: 'hacker@evil.com',
      password: 'wrongpassword',
    });
    fixture.detectChanges();

    const submitBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    submitBtn.click();
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/auth/login');
    req.flush(
      { message: 'Credenziali non valide' },
      { status: 401, statusText: 'Unauthorized' }
    );

    fixture.detectChanges();

    const errorBanner = fixture.nativeElement.querySelector(
      '[data-testid="error-banner"]'
    );
    expect(errorBanner).toBeTruthy();
    expect(errorBanner.textContent).toContain('Credenziali non valide');
  });

  it('dovrebbe disabilitare il pulsante submit se il form non è valido', () => {
    const submitBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    expect(submitBtn.disabled).toBeTrue();
  });
});
