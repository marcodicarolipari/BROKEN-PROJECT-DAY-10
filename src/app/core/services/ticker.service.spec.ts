import {
  TestBed,
  fakeAsync,
  tick,
  discardPeriodicTasks,
} from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TickerService, TickerResponse } from './ticker.service';

describe('TickerService', () => {
  let service: TickerService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TickerService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(TickerService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('dovrebbe aggiornare currentPrice tramite updatePrice()', () => {
    expect(service.currentPrice()).toBe(0);

    service.updatePrice(42.5);

    expect(service.currentPrice()).toBe(42.5);
  });

  it('dovrebbe formattare il prezzo con il simbolo €', () => {
    service.updatePrice(123.456);

    expect(service.priceFormatted()).toBe('€123.46');
  });

  it('dovrebbe avere isLoading=false di default', () => {
    expect(service.isLoading()).toBeFalse();
  });

  it('dovrebbe formattare zero come €0.00', () => {
    expect(service.priceFormatted()).toBe('€0.00');
  });

  it('dovrebbe chiamare /api/ticker/:symbol dopo debounceTime', fakeAsync(() => {
    const mockResponse: TickerResponse = {
      symbol: 'ENI',
      price: 13.75,
      timestamp: Date.now(),
    };

    service.fetchLatestPrice('ENI');

    // Avanza il tempo per superare il debounceTime(300)
    tick(300);

    // Risponde alla richiesta HTTP
    const req = httpMock.expectOne('/api/ticker/ENI');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);

    // Verifica che il prezzo sia stato aggiornato
    expect(service.currentPrice()).toBe(13.75);
    expect(service.isLoading()).toBeFalse();

  }));

  it('dovrebbe impostare isLoading=true durante il fetch', fakeAsync(() => {
    service.fetchLatestPrice('UCG');

    tick(300);

    expect(service.isLoading()).toBeTrue();

    const req = httpMock.expectOne('/api/ticker/UCG');
    req.flush({ symbol: 'UCG', price: 5.20, timestamp: Date.now() });

    expect(service.isLoading()).toBeFalse();

    discardPeriodicTasks();
  }));
});
