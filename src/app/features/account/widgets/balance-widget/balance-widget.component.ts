import {
  Component,
  Input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-balance-widget',
  standalone: true,
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="balance-widget">
      <h3 class="titolare" data-testid="titolare">{{ titolare }}</h3>
      <p class="saldo" data-testid="saldo">
        {{ saldo | currency : 'EUR' }}
      </p>
      <span class="label">Saldo disponibile</span>
    </div>
  `,
  styles: [
    `
      .balance-widget {
        background: white;
        border-radius: 8px;
        padding: 24px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        text-align: center;
      }
      .titolare {
        font-size: 0.875rem;
        color: #666;
        margin-bottom: 8px;
      }
      .saldo {
        font-size: 2rem;
        font-weight: 700;
        color: #1a3a6b;
        margin-bottom: 4px;
      }
      .label {
        font-size: 0.75rem;
        color: #999;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
    `,
  ],
})
export class BalanceWidgetComponent {
  @Input() saldo: number = 0;
  @Input() titolare: string = '';
}
