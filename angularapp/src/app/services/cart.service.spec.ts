import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { FoodItem } from '../models/food-item.model';

describe('CartService', () => {
  let service: CartService;

  const mockItem: FoodItem = {
    id: 1,
    name: 'Burger',
    description: 'Tasty burger',
    price: 9.99,
    category: 'Fast Food',
    imageUrl: 'burger.jpg',
    available: true
  };

  const mockItem2: FoodItem = {
    id: 2,
    name: 'Pizza',
    description: 'Cheese pizza',
    price: 12.50,
    category: 'Italian',
    imageUrl: 'pizza.jpg',
    available: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
    service.clearCart();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add item to cart', () => {
    service.addToCart(mockItem);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].foodItem.name).toBe('Burger');
    expect(items[0].quantity).toBe(1);
  });

  it('should increment quantity when adding same item', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(2);
  });

  it('should handle multiple different items', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem2);
    const items = service.getCartItems();
    expect(items.length).toBe(2);
  });

  it('should remove item from cart', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem2);
    service.removeFromCart(1);
    const items = service.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].foodItem.name).toBe('Pizza');
  });

  it('should update item quantity', () => {
    service.addToCart(mockItem);
    service.updateQuantity(1, 5);
    const items = service.getCartItems();
    expect(items[0].quantity).toBe(5);
  });

  it('should remove item when quantity set to 0', () => {
    service.addToCart(mockItem);
    service.updateQuantity(1, 0);
    const items = service.getCartItems();
    expect(items.length).toBe(0);
  });

  it('should calculate total correctly', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem2);
    // 9.99 * 1 + 12.50 * 1 = 22.49
    expect(service.getTotal()).toBeCloseTo(22.49, 2);
  });

  it('should calculate total with multiple quantities', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem);
    // 9.99 * 2 = 19.98
    expect(service.getTotal()).toBeCloseTo(19.98, 2);
  });

  it('should return item count', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem);
    service.addToCart(mockItem2);
    // 2 + 1 = 3
    expect(service.getItemCount()).toBe(3);
  });

  it('should clear cart', () => {
    service.addToCart(mockItem);
    service.addToCart(mockItem2);
    service.clearCart();
    expect(service.getCartItems().length).toBe(0);
    expect(service.getTotal()).toBe(0);
    expect(service.getItemCount()).toBe(0);
  });

  it('should emit cart changes via observable', (done) => {
    service.cart$.subscribe(items => {
      if (items.length === 1) {
        expect(items[0].foodItem.name).toBe('Burger');
        done();
      }
    });
    service.addToCart(mockItem);
  });

  it('should return copy of cart items, not reference', () => {
    service.addToCart(mockItem);
    const items1 = service.getCartItems();
    const items2 = service.getCartItems();
    expect(items1).not.toBe(items2);
    expect(items1).toEqual(items2);
  });
});
