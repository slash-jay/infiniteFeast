import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FoodItemService } from '../../../services/food-item.service';
import { CartService } from '../../../services/cart.service';
import { OrderService } from '../../../services/order.service';
import { FoodItem } from '../../../models/food-item.model';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css'
})
export class MenuComponent implements OnInit {
  foodItems: FoodItem[] = [];
  filteredItems: FoodItem[] = [];
  recommendedItems: FoodItem[] = [];
  categories: string[] = [];
  selectedCategory = 'All';
  loading = true;
  addedItemId: number | null = null;

  constructor(
    private foodItemService: FoodItemService,
    private cartService: CartService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.foodItemService.getAvailableFoodItems().subscribe({
      next: (items) => {
        this.foodItems = items;
        this.filteredItems = items;
        this.categories = ['All', ...new Set(items.map(i => i.category).filter(c => c))];
        this.loading = false;
        this.loadRecommendations(items);
      },
      error: () => this.loading = false
    });
  }

  loadRecommendations(allItems: FoodItem[]): void {
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        const frequencyMap = new Map<number, number>();
        orders.forEach(order => {
          order.items.forEach(item => {
            const count = frequencyMap.get(item.foodItemId) || 0;
            frequencyMap.set(item.foodItemId, count + item.quantity);
          });
        });
        const sortedIds = [...frequencyMap.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(entry => entry[0]);
        this.recommendedItems = sortedIds
          .map(id => allItems.find(item => item.id === id))
          .filter((item): item is FoodItem => !!item);
      },
      error: () => { /* silently fail — no recommendations */ }
    });
  }

  filterByCategory(category: string): void {
    this.selectedCategory = category;
    this.filteredItems = category === 'All'
      ? this.foodItems
      : this.foodItems.filter(item => item.category === category);
  }

  addToCart(item: FoodItem): void {
    this.cartService.addToCart(item);
    this.addedItemId = item.id!;
    setTimeout(() => this.addedItemId = null, 1500);
  }
}
