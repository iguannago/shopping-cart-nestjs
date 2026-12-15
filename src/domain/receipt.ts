import { Decimal } from 'decimal.js';
import type { Product } from './product.js';

export interface ReceiptLine {
  readonly product: Product;
  readonly quantity: number;
}

export class Receipt {
  constructor(
    public readonly lines: readonly ReceiptLine[],
    public readonly subtotal: Decimal,
    public readonly discount: Decimal,
  ) {}

  get total(): Decimal {
    return this.subtotal.minus(this.discount);
  }
}
