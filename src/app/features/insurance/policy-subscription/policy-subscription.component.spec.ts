import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { PolicySubscriptionComponent } from './policy-subscription.component';
import { FiscalCodeService } from '../../../core/services/fiscal-code.service';

describe('PolicySubscriptionComponent', () => {
  let component: PolicySubscriptionComponent;
  let fixture: ComponentFixture<PolicySubscriptionComponent>;
  let httpMock: HttpTestingController;

  const VALID_CF = 'RSSMRA80A01H501Z';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PolicySubscriptionComponent],
      providers: [
        FiscalCodeService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PolicySubscriptionComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // ✅ TEST: il componente si crea
  it('dovrebbe creare il componente', () => {
    expect(component).toBeTruthy();
  });

  // ✅ TEST: il form contiene tutti i campi attesi
  it('dovrebbe inizializzare il form con i controlli corretti', () => {
    expect(component.policyForm.get('holderName')).toBeTruthy();
    expect(component.policyForm.get('codiceFiscale')).toBeTruthy();
    expect(component.policyForm.get('ibanPagamento')).toBeTruthy();
    expect(component.policyForm.get('pin')).toBeTruthy();
    expect(component.policyForm.get('confermaPin')).toBeTruthy();
    expect(component.policyForm.get('beneficiaries')).toBeTruthy();
  });

  // ✅ TEST: FormArray inizialmente vuoto
  it('dovrebbe avere il FormArray beneficiaries vuoto inizialmente', () => {
    expect(component.beneficiaries.length).toBe(0);
  });

  // ✅ TEST: addBeneficiary aggiunge un gruppo al FormArray
  it('dovrebbe aggiungere un beneficiario al click su addBeneficiary()', () => {
    component.addBeneficiary();

    expect(component.beneficiaries.length).toBe(1);

    const ben = component.beneficiaries.at(0);
    expect(ben.get('nome')).toBeTruthy();
    expect(ben.get('cognome')).toBeTruthy();
    expect(ben.get('percentuale')).toBeTruthy();
  });

  // ✅ TEST: removeBeneficiary rimuove l'elemento corretto
  it('dovrebbe rimuovere il beneficiario corretto tramite removeBeneficiary()', () => {
    component.addBeneficiary();
    component.addBeneficiary();
    component.addBeneficiary();

    expect(component.beneficiaries.length).toBe(3);

    component.removeBeneficiary(1);

    expect(component.beneficiaries.length).toBe(2);
  });

  // ✅ TEST: il pulsante "Aggiungi Beneficiario" aggiorna il DOM
  it('dovrebbe aggiornare il DOM quando si aggiunge un beneficiario', () => {
    const addBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="add-beneficiary-btn"]'
    );
    addBtn.click();
    fixture.detectChanges();

    const benRow = fixture.nativeElement.querySelector(
      '[data-testid="beneficiary-0"]'
    );
    expect(benRow).toBeTruthy();
  });

  // ✅ TEST: cross-field validator pinMismatch
  it('dovrebbe rilevare pin non corrispondenti tramite il validator cross-field', () => {
    component.policyForm.patchValue({
      pin: '123456',
      confermaPin: '654321',
    });
    component.policyForm.updateValueAndValidity();

    expect(component.policyForm.errors?.['pinMismatch']).toBeTrue();
  });

  // ✅ TEST: pin corrispondenti — nessun errore
  it('dovrebbe non avere errori pinMismatch quando i PIN corrispondono', () => {
    component.policyForm.patchValue({
      pin: '123456',
      confermaPin: '123456',
    });
    component.policyForm.updateValueAndValidity();

    expect(component.policyForm.errors?.['pinMismatch']).toBeFalsy();
  });

  // ✅ TEST: il messaggio di errore pinMismatch appare nel DOM
  it('dovrebbe mostrare il messaggio di errore pinMismatch nel DOM', () => {
    component.policyForm.patchValue({
      pin: '111111',
      confermaPin: '222222',
    });
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector(
      '[data-testid="pin-mismatch-error"]'
    );
    expect(errorEl).toBeTruthy();
    expect(errorEl.textContent.trim()).toContain('non corrispondono');
  });

  // ✅ TEST: validatore asincrono su codiceFiscale
  it('dovrebbe validare il codice fiscale tramite HTTP', fakeAsync(() => {
    component.policyForm.get('codiceFiscale')?.setValue(VALID_CF);

    // Aspetta il debounce del validator asincrono (500ms)
    tick(500);

    const req = httpMock.expectOne(`/api/fiscal-code/verify/${VALID_CF}`);
    expect(req.request.method).toBe('GET');

    req.flush({ valid: true, codiceFiscale: VALID_CF });

    tick(0);
    fixture.detectChanges();

    expect(component.codiceFiscale?.errors).toBeNull();
    expect(component.codiceFiscale?.pending).toBeFalse();
  }));

  // ✅ TEST: errore di validazione per CF non valido
  it('dovrebbe impostare cfInvalid per un codice fiscale non valido via HTTP', fakeAsync(() => {
    component.policyForm.get('codiceFiscale')?.setValue(VALID_CF);

    tick(500);

    const req = httpMock.expectOne(`/api/fiscal-code/verify/${VALID_CF}`);
    req.flush({ valid: false, codiceFiscale: VALID_CF });

    tick(0);
    fixture.detectChanges();

    expect(component.codiceFiscale?.errors?.['cfInvalid']).toBeTrue();
  }));

  // ✅ TEST: il submit è disabilitato quando il form non è valido
  it('dovrebbe disabilitare il pulsante submit se il form è non valido', () => {
    const submitBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="submit-policy-btn"]'
    );
    expect(submitBtn.disabled).toBeTrue();
  });

  // ✅ TEST: verifica IBAN con pattern italiano
  it('dovrebbe rifiutare un IBAN non valido', () => {
    component.policyForm.get('ibanPagamento')?.setValue('XX-12345');
    component.policyForm.get('ibanPagamento')?.markAsTouched();

    expect(component.policyForm.get('ibanPagamento')?.invalid).toBeTrue();
  });

  it('dovrebbe accettare un IBAN italiano valido', () => {
    component.policyForm
      .get('ibanPagamento')
      ?.setValue('IT60X0542811101000000123456');

    expect(
      component.policyForm.get('ibanPagamento')?.errors?.['pattern']
    ).toBeFalsy();
  });
});
