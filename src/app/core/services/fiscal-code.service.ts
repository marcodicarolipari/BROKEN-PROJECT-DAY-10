import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FiscalCodeVerifyResponse {
  valid: boolean;
  codiceFiscale: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  birthCity?: string;
}

@Injectable({
  providedIn: 'root',
})
export class FiscalCodeService {
  private http = inject(HttpClient);

  verify(codiceFiscale: string): Observable<FiscalCodeVerifyResponse> {
    return this.http.get<FiscalCodeVerifyResponse>(
      `/api/fiscal-code/verify/${codiceFiscale}`
    );
  }

  /**
   * Controlla che il codice fiscale abbia il formato corretto (16 caratteri alfanumerici)
   */
  hasValidFormat(codiceFiscale: string): boolean {
    const cfRegex = /^[A-Z]{6}[0-9]{2}[A-Z][0-9]{2}[A-Z][0-9]{3}[A-Z]$/i;
    return cfRegex.test(codiceFiscale);
  }
}
