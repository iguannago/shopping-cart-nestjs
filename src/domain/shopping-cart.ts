import type { Product } from './product.js';

export class ShoppingCart {
  private readonly quantities: Map<string, number> = new Map();

  add(product: Product): void {
    this.quantities.set(product.id, this.quantityOf(product.id) + 1);
  }

  quantityOf(productId: string): number {
    return this.quantities.get(productId) ?? 0;
  }

  remove(productId: string) {
    const currentQuantity = this.quantityOf(productId);

    if (currentQuantity <= 1) {
      this.quantities.delete(productId);
      return;
    }

    this.quantities.set(productId, currentQuantity - 1);
  }
}
