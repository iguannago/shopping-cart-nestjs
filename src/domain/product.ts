import { Decimal } from 'decimal.js';

export class Product {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly price: Decimal,
  ) {
    if (id.trim().length === 0) {
      throw new Error('Product ID cannot be empty');
    }

    if (!price.isFinite() || price.lessThanOrEqualTo(0)) {
      throw new Error('Product price must be a positive number');
    }
  }
}
