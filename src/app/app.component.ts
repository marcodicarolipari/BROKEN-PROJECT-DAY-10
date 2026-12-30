import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main>
      <header>
        <h1>🏦 LipariBank Dashboard</h1>
      </header>
      <router-outlet />
    </main>
  `,
  styles: [
    `
      header {
        background: #1a3a6b;
        color: white;
        padding: 16px 24px;
      }
      h1 {
        font-size: 1.5rem;
      }
      main {
        min-height: 100vh;
      }
    `,
  ],
})
export class AppComponent {
  title = 'lipari-bank-testing';
}
