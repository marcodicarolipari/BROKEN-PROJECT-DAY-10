# 🏦 LipariBank Testing Suite

Progetto Angular 19 standalone con una suite di test per la **LipariBank Dashboard**.
Contiene **3 bug intenzionali** nei test — trovali e correggili!

---

## Installazione e avvio

```bash
# Installa le dipendenze
npm install

# Avvia il server di sviluppo
ng serve
```

---

## Eseguire i test

### Karma (default)
```bash
# Esecuzione singola
ng test

# Watch mode — riesegue i test ad ogni modifica
ng test --watch

# Con code coverage
ng test --code-coverage
```

Il report di coverage sarà disponibile in `coverage/lipari-bank-testing/index.html`.

### Vitest (alternativa moderna)
```bash
# Aggiungi il plugin AnalogJS per Vitest
ng add @analogjs/vitest

# Esegui con Vitest
npx vitest

# Watch mode
npx vitest --watch

# Coverage con Vitest
npx vitest --coverage
```

---

## Struttura del progetto

```
src/app/
├── core/
│   └── services/
│       ├── ticker.service.ts
│       ├── ticker.service.spec.ts
│       ├── auth.service.ts
│       └── fiscal-code.service.ts
└── features/
    ├── auth/login/
    │   ├── login.component.ts
    │   └── login.integration.spec.ts
    ├── account/widgets/balance-widget/
    │   ├── balance-widget.component.ts
    │   └── balance-widget.component.spec.ts
    └── insurance/policy-subscription/
        ├── policy-subscription.component.ts
        └── policy-subscription.component.spec.ts
```

---

## 🎯 Le 3 Missioni di Testing

> Trova e correggi i bug nascosti nei test. Ogni bug produce un errore specifico in console.

---

### 🐛 MISSIONE #1 — BalanceWidgetComponent
**File:** `src/app/features/account/widgets/balance-widget/balance-widget.component.spec.ts`

**Sintomo:** Il test `'dovrebbe mostrare il saldo corretto'` passa al verde, ma non sta davvero testando nulla di utile.


---

### 🐛 MISSIONE #2 — TickerService
**File:** `src/app/core/services/ticker.service.spec.ts`

**Sintomo:** In console appare l'errore:
```
Error: 1 timer(s) still in the queue.
```


---

### 🐛 MISSIONE #3 — LoginComponent (Integration Test)
**File:** `src/app/features/auth/login/login.integration.spec.ts`

**Sintomo:** Il test `'dovrebbe navigare a /dashboard dopo login riuscito'` fallisce perché `router.url` è `'/'` invece di `'/dashboard'`. In alcuni casi potresti vedere:
```
NullInjectorError: No provider for Router!
```


---

## Concetti Angular Testing coperti

| Concetto | File |
|----------|------|
| `ComponentFixture` + `detectChanges()` | `balance-widget.component.spec.ts` |
| `ChangeDetectionStrategy.OnPush` nei test | `balance-widget.component.spec.ts` |
| `fakeAsync` + `tick()` + `discardPeriodicTasks()` | `ticker.service.spec.ts` |
| `HttpTestingController` + `httpMock.verify()` | `ticker.service.spec.ts` |
| `provideRouter()` nei test di integrazione | `login.integration.spec.ts` |
| `provideHttpClientTesting()` | tutti i file con HTTP |
| Validatori asincroni con `fakeAsync` | `policy-subscription.component.spec.ts` |
| Cross-field validators | `policy-subscription.component.spec.ts` |
| `FormArray` testing | `policy-subscription.component.spec.ts` |
| Signal testing (`signal()`, `computed()`) | `ticker.service.spec.ts` |

---

## Riferimenti utili

- [Angular Testing Guide](https://angular.dev/guide/testing)
- [Jasmine Docs](https://jasmine.github.io/api/edge/global.html)
- [fakeAsync & tick()](https://angular.dev/guide/testing/components-scenarios#fakeasync)
- [HttpClientTestingModule](https://angular.dev/guide/http/testing)
- [AnalogJS Vitest](https://analogjs.org/docs/testing)

---

## Bonus Mission — Feature da Implementare (opzionale, ~1 ora)

Una volta risolti i 3 bug, implementa la seguente feature per consolidare i concetti del giorno.

### Suite di test per FiscalCodeService con HttpTestingController

Il progetto include `fiscal-code.service.ts` ma non ha nessun file `.spec.ts` associato. Il servizio effettua chiamate HTTP reali per la validazione del codice fiscale.

**Cosa implementare:**

Crea un nuovo file `fiscal-code.service.spec.ts` con una suite di test unitari che copra i seguenti scenari:

1. **Validazione riuscita**: data una richiesta HTTP con un codice fiscale valido, il servizio emette `{ valid: true, name: '...' }`. Usa `HttpTestingController` per intercettare la richiesta e rispondere con un body mock. Verifica che la richiesta sia andata all'URL corretto.

2. **Codice fiscale non trovato**: quando il backend risponde con `404`, il servizio emette `{ valid: false, name: null }` (non lancia eccezione). Verifica che la gestione dell'errore `404` produca questo specifico output.

3. **Errore di rete / server 500**: quando il backend risponde con `500`, il servizio rilancia l'errore verso il chiamante. Verifica che l'Observable prodotto dal servizio emetta un errore in questo caso.

4. **Debounce**: se il metodo viene chiamato più volte in rapida successione (entro il debounce configurato nel servizio), viene inviata una sola richiesta HTTP. Usa `fakeAsync` e `tick()` per controllare il tempo.

Tutti i test devono chiamare `httpMock.verify()` nell'`afterEach` per assicurarsi che non rimangano richieste HTTP non gestite.

**Criteri di accettazione:**

- I 4 test descritti esistono e passano tutti con `ng test`.
- Nessun test usa `HttpClient` reale — tutte le chiamate HTTP sono intercettate da `HttpTestingController`.
- Il test del debounce usa `fakeAsync/tick` e non `setTimeout` reale.
- `httpMock.verify()` è presente nell'`afterEach`.
- I test esistenti continuano a passare senza modifiche.

---

*LipariBank Prompt Bootcamp — Automatic Testing: Unit & Integration — Day 10*
