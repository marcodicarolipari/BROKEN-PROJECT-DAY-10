import {
  Component,
  inject,
  OnDestroy,
} from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Observable, Subject, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
  takeUntil,
  catchError,
  first,
} from 'rxjs/operators';
import { FiscalCodeService } from '../../../core/services/fiscal-code.service';

export interface Beneficiary {
  nome: string;
  cognome: string;
  percentuale: number;
}

/**
 * Cross-field validator: verifica che pin e confermaPin corrispondano
 */
function pinMismatchValidator(group: AbstractControl): ValidationErrors | null {
  const pin = group.get('pin')?.value;
  const confermaPin = group.get('confermaPin')?.value;

  if (pin && confermaPin && pin !== confermaPin) {
    return { pinMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-policy-subscription',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="policy-form">
      <h2>Sottoscrizione Polizza Assicurativa</h2>

      <form [formGroup]="policyForm" (ngSubmit)="onSubmit()">

        <!-- Step 1: Dati Intestatario -->
        <section>
          <h3>Dati Intestatario</h3>

          <div class="form-group">
            <label>Nome e Cognome</label>
            <input
              formControlName="holderName"
              data-testid="holder-name"
              placeholder="Mario Rossi"
            />
          </div>

          <div class="form-group">
            <label>Codice Fiscale</label>
            <input
              formControlName="codiceFiscale"
              data-testid="codice-fiscale"
              placeholder="RSSMRA80A01H501Z"
            />
            @if (codiceFiscale?.pending) {
              <span data-testid="cf-validating">Verifica in corso...</span>
            }
            @if (codiceFiscale?.errors?.['cfInvalid']) {
              <span class="error" data-testid="cf-error">
                Codice Fiscale non valido
              </span>
            }
          </div>

          <div class="form-group">
            <label>IBAN per Pagamento</label>
            <input
              formControlName="ibanPagamento"
              data-testid="iban-pagamento"
              placeholder="IT60X0542811101000000123456"
            />
          </div>
        </section>

        <!-- Step 2: Sicurezza -->
        <section [class.error-section]="policyForm.errors?.['pinMismatch']">
          <h3>Sicurezza</h3>

          <div class="form-group">
            <label>PIN (6 cifre)</label>
            <input
              formControlName="pin"
              type="password"
              data-testid="pin-input"
              maxlength="6"
              placeholder="••••••"
            />
          </div>

          <div class="form-group">
            <label>Conferma PIN</label>
            <input
              formControlName="confermaPin"
              type="password"
              data-testid="conferma-pin-input"
              maxlength="6"
              placeholder="••••••"
            />
          </div>

          @if (policyForm.errors?.['pinMismatch']) {
            <span class="error" data-testid="pin-mismatch-error">
              I PIN non corrispondono
            </span>
          }
        </section>

        <!-- Step 3: Beneficiari -->
        <section>
          <h3>Beneficiari</h3>

          <div formArrayName="beneficiaries">
            @for (ben of beneficiaries.controls; track $index; let i = $index) {
              <div [formGroupName]="i" class="beneficiary-row" [attr.data-testid]="'beneficiary-' + i">
                <input
                  formControlName="nome"
                  [attr.data-testid]="'ben-nome-' + i"
                  placeholder="Nome"
                />
                <input
                  formControlName="cognome"
                  [attr.data-testid]="'ben-cognome-' + i"
                  placeholder="Cognome"
                />
                <input
                  formControlName="percentuale"
                  type="number"
                  [attr.data-testid]="'ben-pct-' + i"
                  placeholder="% quota"
                  min="1"
                  max="100"
                />
                <button
                  type="button"
                  [attr.data-testid]="'remove-ben-' + i"
                  (click)="removeBeneficiary(i)"
                >
                  Rimuovi
                </button>
              </div>
            }
          </div>

          <button
            type="button"
            data-testid="add-beneficiary-btn"
            (click)="addBeneficiary()"
          >
            + Aggiungi Beneficiario
          </button>
        </section>

        <button
          type="submit"
          data-testid="submit-policy-btn"
          [disabled]="policyForm.invalid || policyForm.pending"
        >
          Sottoscrivi Polizza
        </button>
      </form>
    </div>
  `,
  styles: [
    `
      .policy-form {
        max-width: 640px;
        margin: 32px auto;
        padding: 24px;
      }
      section {
        background: white;
        border-radius: 8px;
        padding: 24px;
        margin-bottom: 16px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      }
      .error-section {
        border: 1px solid #e53e3e;
      }
      h3 {
        margin-bottom: 16px;
        color: #1a3a6b;
      }
      .form-group {
        margin-bottom: 12px;
      }
      input {
        width: 100%;
        padding: 8px 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
      }
      .error {
        color: #e53e3e;
        font-size: 0.75rem;
        display: block;
        margin-top: 4px;
      }
      .beneficiary-row {
        display: grid;
        grid-template-columns: 1fr 1fr 80px auto;
        gap: 8px;
        margin-bottom: 8px;
      }
      button {
        padding: 8px 16px;
        background: #1a3a6b;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }
      button[type="submit"] {
        width: 100%;
        padding: 12px;
        margin-top: 8px;
      }
    `,
  ],
})
export class PolicySubscriptionComponent implements OnDestroy {
  private fb = inject(FormBuilder);
  private fiscalCodeService = inject(FiscalCodeService);
  private destroy$ = new Subject<void>();

  policyForm: FormGroup = this.fb.group(
    {
      holderName: ['', [Validators.required, Validators.minLength(3)]],
      codiceFiscale: [
        '',
        [Validators.required],
        [this.createFiscalCodeAsyncValidator()],
      ],
      ibanPagamento: [
        '',
        [
          Validators.required,
          Validators.pattern(/^IT\d{2}[A-Z0-9]{23}$/),
        ],
      ],
      pin: [
        '',
        [Validators.required, Validators.pattern(/^\d{6}$/)],
      ],
      confermaPin: ['', [Validators.required]],
      beneficiaries: this.fb.array([]),
    },
    { validators: pinMismatchValidator }
  );

  get codiceFiscale() {
    return this.policyForm.get('codiceFiscale');
  }

  get beneficiaries(): FormArray {
    return this.policyForm.get('beneficiaries') as FormArray;
  }

  addBeneficiary(): void {
    const beneficiaryGroup = this.fb.group({
      nome: ['', Validators.required],
      cognome: ['', Validators.required],
      percentuale: [null, [Validators.required, Validators.min(1), Validators.max(100)]],
    });
    this.beneficiaries.push(beneficiaryGroup);
  }

  removeBeneficiary(index: number): void {
    this.beneficiaries.removeAt(index);
  }

  private createFiscalCodeAsyncValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || !this.fiscalCodeService.hasValidFormat(control.value)) {
        return of({ cfInvalid: true });
      }

      return of(control.value).pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap((cf) => this.fiscalCodeService.verify(cf)),
        map((response) => (response.valid ? null : { cfInvalid: true })),
        catchError(() => of({ cfInvalid: true })),
        first()
      );
    };
  }

  onSubmit(): void {
    if (this.policyForm.valid) {
      console.log('Polizza sottoscritta:', this.policyForm.value);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
