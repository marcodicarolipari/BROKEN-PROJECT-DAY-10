import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BalanceWidgetComponent } from './balance-widget.component';

describe('BalanceWidgetComponent', () => {
  let component: BalanceWidgetComponent;
  let fixture: ComponentFixture<BalanceWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalanceWidgetComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BalanceWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('dovrebbe creare il componente', () => {
    expect(component).toBeTruthy();
  });

  it('dovrebbe mostrare il nome del titolare', () => {
    fixture.componentRef.setInput('titolare', 'Mario Rossi');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement.querySelector(
      '[data-testid="titolare"]'
    );
    expect(el.textContent?.trim()).toBe('Mario Rossi');
  });

  it('dovrebbe mostrare il saldo corretto', () => {
    fixture.componentRef.setInput('saldo', 1000);
    fixture.detectChanges();

    const el: HTMLElement | null = fixture.nativeElement.querySelector(
      '[data-testid="saldo"]'
    );
    expect(el?.textContent?.trim()).toBe('€1,000.00');
  });

  it('dovrebbe mostrare €0 come saldo di default', () => {
    const el: HTMLElement = fixture.nativeElement.querySelector(
      '[data-testid="saldo"]'
    );
    expect(el.textContent?.trim()).toBe('€0.00');
  });

  it('dovrebbe mostrare saldo negativo nel DOM', () => {
    fixture.componentRef.setInput('saldo', -500);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement.querySelector(
      '[data-testid="saldo"]'
    );
    expect(el.textContent?.trim()).toBe('-€500.00');
  });
});
