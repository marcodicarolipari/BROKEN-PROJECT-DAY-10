import { Injectable, computed, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject, interval } from 'rxjs';
import { debounceTime, switchMap, takeUntil } from 'rxjs/operators';

export interface TickerResponse {
  symbol: string;
  price: number;
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
export class TickerService {
  private http = inject(HttpClient);

  // Signals
  currentPrice = signal<number>(0);
  isLoading = signal<boolean>(false);

  // Computed signal
  priceFormatted = computed(() => {
    const price = this.currentPrice();
    return `€${price.toFixed(2)}`;
  });

  // Subject per debounce delle richieste di fetch
  private fetchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  // Polling interval (ogni 30 secondi) — usato in ngOnInit-like lifecycle
  private pollingInterval$ = interval(30000);

  constructor() {
    this.fetchSubject
      .pipe(
        debounceTime(300),
        switchMap((symbol) => {
          this.isLoading.set(true);
          return this.http.get<TickerResponse>(`/api/ticker/${symbol}`);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (response) => {
          this.currentPrice.set(response.price);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });

    // Polling automatico per aggiornare il prezzo corrente
    this.pollingInterval$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // In produzione potrebbe fare un refresh automatico
        // Per ora logga solo
        console.log('Polling tick at', new Date().toISOString());
      });
  }

  updatePrice(price: number): void {
    this.currentPrice.set(price);
  }

  fetchLatestPrice(symbol: string): void {
    this.fetchSubject.next(symbol);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
