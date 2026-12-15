import { Decimal } from 'decimal.js';
import { Product } from './product.js';
import { ShoppingCart } from './shopping-cart.js';

describe('ShoppingCart', () => {
  it('has one unit after adding a product', () => {
    const cart = new ShoppingCart();
    const product = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );

    cart.add(product);

    expect(cart.quantityOf('cornflakes')).toBe(1);
  });

  it('has two units after adding the same product twice', () => {
    const cart = new ShoppingCart();
    const product = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );

    cart.add(product);
    cart.add(product);

    expect(cart.quantityOf('cornflakes')).toBe(2);
  });

  it('has zero units for a product that has not been added', () => {
    const cart = new ShoppingCart();
    expect(cart.quantityOf('cornflakes')).toBe(0);
  });

  it('tracks quantities of multiple products', () => {
    const cart = new ShoppingCart();
    const product1 = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );
    const product2 = new Product('milk', 'Milk', new Decimal('1.50'));

    cart.add(product1);
    cart.add(product2);
    cart.add(product1);

    expect(cart.quantityOf('cornflakes')).toBe(2);
    expect(cart.quantityOf('milk')).toBe(1);
  });

  it('removes one unit of a product', () => {
    const cart = new ShoppingCart();
    const product = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );

    cart.add(product);
    cart.add(product);
    cart.remove(product.id);

    expect(cart.quantityOf('cornflakes')).toBe(1);
  });

  it('removes all units of a product', () => {
    const cart = new ShoppingCart();
    const product = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );

    cart.add(product);
    cart.add(product);
    cart.remove(product.id);
    cart.remove(product.id);

    expect(cart.quantityOf('cornflakes')).toBe(0);
  });

  it('removing a product that is not in the cart does nothing', () => {
    const cart = new ShoppingCart();

    cart.remove('cornflakes');

    expect(cart.quantityOf('cornflakes')).toBe(0);
  });

  it('leaves other products unaffected when removing a product', () => {
    const cart = new ShoppingCart();
    const product1 = new Product(
      'cornflakes',
      'Cornflakes',
      new Decimal('2.50'),
    );
    const product2 = new Product('milk', 'Milk', new Decimal('1.50'));

    cart.add(product1);
    cart.add(product2);
    cart.remove(product1.id);

    expect(cart.quantityOf('cornflakes')).toBe(0);
    expect(cart.quantityOf('milk')).toBe(1);
  });

  it('returns an empty receipt with zero totals', () => {
    const cart = new ShoppingCart();
    const receipt = cart.receipt();

    expect(receipt.lines).toEqual([]);
    expect(receipt.subtotal.equals(new Decimal('0'))).toBe(true);
    expect(receipt.discount.equals(new Decimal('0'))).toBe(true);
    expect(receipt.total.equals(new Decimal('0'))).toBe(true);
  });
});
