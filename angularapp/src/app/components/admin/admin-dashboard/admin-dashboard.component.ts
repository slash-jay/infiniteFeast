import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FoodItemService } from '../../../services/food-item.service';
import { OrderService } from '../../../services/order.service';
import { FoodItem } from '../../../models/food-item.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  foodItems: FoodItem[] = [];
  loading = true;
  successMessage = '';

  // Quick stats
  totalItems = 0;
  availableItems = 0;
  totalOrders = 0;
  pendingOrders = 0;
  todayRevenue = 0;

  constructor(
    private foodItemService: FoodItemService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadFoodItems();
    this.loadStats();
  }

  loadStats(): void {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.totalOrders = orders.length;
        this.pendingOrders = orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
        const today = new Date().toDateString();
        this.todayRevenue = orders
          .filter(o => o.createdAt && new Date(o.createdAt).toDateString() === today)
          .reduce((s, o) => s + o.totalPrice, 0);
      }
    });
  }

  loadFoodItems(): void {
    this.loading = true;
    this.foodItemService.getAllFoodItems().subscribe({
      next: (items) => {
        this.foodItems = items;
        this.totalItems = items.length;
        this.availableItems = items.filter(i => i.available).length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  toggleAvailability(item: FoodItem): void {
    const updated = { ...item, available: !item.available };
    this.foodItemService.updateFoodItem(item.id!, updated).subscribe({
      next: () => this.loadFoodItems()
    });
  }

  deleteItem(id: number): void {
    if (confirm('Are you sure you want to delete this food item?')) {
      this.foodItemService.deleteFoodItem(id).subscribe({
        next: () => {
          this.successMessage = 'Food item deleted successfully';
          this.loadFoodItems();
          setTimeout(() => this.successMessage = '', 3000);
        }
      });
    }
  }
}
