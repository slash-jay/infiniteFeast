import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../../services/cart.service';
import { OrderService } from '../../../services/order.service';
import { CartItem, OrderRequest } from '../../../models/order.model';

interface PromoCode {
  code: string;
  discount: number; // percentage
  label: string;
  minOrder: number;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  subtotal = 0;
  loading = false;
  orderPlaced = false;
  errorMessage = '';

  // Promo / coupon
  promoInput = '';
  appliedPromo: PromoCode | null = null;
  promoError = '';
  promoSuccess = '';

  // Tax & charges
  readonly GST_RATE = 5;
  readonly SERVICE_CHARGE_RATE = 2;
  readonly DELIVERY_FEE = 30;
  readonly FREE_DELIVERY_MIN = 500;

  availablePromos: PromoCode[] = [
    { code: 'WELCOME10', discount: 10, label: '10% off on first order', minOrder: 100 },
    { code: 'FOODIE20', discount: 20, label: '20% off on orders above ₹500', minOrder: 500 },
    { code: 'FLAT15', discount: 15, label: '15% off on orders above ₹300', minOrder: 300 },
    { code: 'SAVE5', discount: 5, label: '5% off on all orders', minOrder: 0 }
  ];

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.subtotal = this.cartService.getTotal();
    });
  }

  get discountAmount(): number {
    return this.appliedPromo ? (this.subtotal * this.appliedPromo.discount) / 100 : 0;
  }

  get afterDiscount(): number {
    return this.subtotal - this.discountAmount;
  }

  get gstAmount(): number {
    return (this.afterDiscount * this.GST_RATE) / 100;
  }

  get serviceCharge(): number {
    return (this.afterDiscount * this.SERVICE_CHARGE_RATE) / 100;
  }

  get deliveryFee(): number {
    return this.subtotal >= this.FREE_DELIVERY_MIN ? 0 : this.DELIVERY_FEE;
  }

  get grandTotal(): number {
    return this.afterDiscount + this.gstAmount + this.serviceCharge + this.deliveryFee;
  }

  applyPromo(): void {
    this.promoError = '';
    this.promoSuccess = '';
    const code = this.promoInput.trim().toUpperCase();
    const promo = this.availablePromos.find(p => p.code === code);

    if (!promo) {
      this.promoError = 'Invalid promo code';
      return;
    }
    if (this.subtotal < promo.minOrder) {
      this.promoError = `Minimum order of ₹${promo.minOrder} required for this code`;
      return;
    }
    this.appliedPromo = promo;
    this.promoSuccess = `"${promo.code}" applied — ${promo.label}`;
  }

  removePromo(): void {
    this.appliedPromo = null;
    this.promoInput = '';
    this.promoSuccess = '';
    this.promoError = '';
  }

  increaseQuantity(foodItemId: number): void {
    const item = this.cartItems.find(i => i.foodItem.id === foodItemId);
    if (item) {
      this.cartService.updateQuantity(foodItemId, item.quantity + 1);
    }
  }

  decreaseQuantity(foodItemId: number): void {
    const item = this.cartItems.find(i => i.foodItem.id === foodItemId);
    if (item) {
      this.cartService.updateQuantity(foodItemId, item.quantity - 1);
    }
  }

  removeItem(foodItemId: number): void {
    this.cartService.removeFromCart(foodItemId);
  }

  placeOrder(): void {
    if (this.cartItems.length === 0) return;

    this.loading = true;
    this.errorMessage = '';

    const orderRequest: OrderRequest = {
      items: this.cartItems.map(item => ({
        foodItemId: item.foodItem.id,
        quantity: item.quantity
      }))
    };

    this.orderService.placeOrder(orderRequest).subscribe({
      next: () => {
        this.loading = false;
        this.orderPlaced = true;
        this.cartService.clearCart();
        this.appliedPromo = null;
        setTimeout(() => this.router.navigate(['/user/orders']), 2000);
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to place order';
      }
    });
  }
}
