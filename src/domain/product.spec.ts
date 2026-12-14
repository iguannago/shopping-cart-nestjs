import { Decimal } from 'decimal.js';
import { Product } from './product.js';

describe('Product', () => {
  it('creates a product with valid details', () => {
    const product = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );

    expect(product.id).toBe('cornflakes');
    expect(product.name).toBe('Cornflakes');
    expect(product.price.equals(new Decimal('2.50'))).toBe(true);
  });

  it.each(['', ' ', '\t\n'])('rejects a blank ID: %j', (id) => {
    expect(() => new Product(id, 'Cornflakes', new Decimal('2.50'))).toThrow(
      'Product ID cannot be empty',
    );
  });

  it.each(['0', '-2.50', 'NaN', 'Infinity', '-Infinity'])(
    'rejects an invalid price: %s',
    (price) => {
      expect(
        () => new Product('cornflakes', 'Cornflakes', new Decimal(price)),
      ).toThrow('Product price must be a positive number');
    },
  );
});
