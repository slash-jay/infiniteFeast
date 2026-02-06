import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../models/order.model';
import { FoodItem } from '../models/food-item.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  addToCart(foodItem: FoodItem): void {
    const existing = this.cartItems.find(item => item.foodItem.id === foodItem.id);
    if (existing) {
      existing.quantity++;
    } else {
      this.cartItems.push({
        foodItem: {
          id: foodItem.id!,
          name: foodItem.name,
          price: foodItem.price,
          imageUrl: foodItem.imageUrl
        },
        quantity: 1
      });
    }
    this.cartSubject.next([...this.cartItems]);
  }

  removeFromCart(foodItemId: number): void {
    this.cartItems = this.cartItems.filter(item => item.foodItem.id !== foodItemId);
    this.cartSubject.next([...this.cartItems]);
  }

  updateQuantity(foodItemId: number, quantity: number): void {
    const item = this.cartItems.find(item => item.foodItem.id === foodItemId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(foodItemId);
      } else {
        item.quantity = quantity;
        this.cartSubject.next([...this.cartItems]);
      }
    }
  }

  getCartItems(): CartItem[] {
    return [...this.cartItems];
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + (item.foodItem.price * item.quantity), 0);
  }

  getItemCount(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  clearCart(): void {
    this.cartItems = [];
    this.cartSubject.next([]);
  }
}
