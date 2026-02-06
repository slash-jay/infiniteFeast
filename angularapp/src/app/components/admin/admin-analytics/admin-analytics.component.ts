import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../services/order.service';
import { FoodItemService } from '../../../services/food-item.service';
import { Order } from '../../../models/order.model';
import { FoodItem } from '../../../models/food-item.model';

interface CategoryRevenue {
  category: string;
  revenue: number;
  orders: number;
  percent: number;
  color: string;
}

interface TopItem {
  name: string;
  quantity: number;
  revenue: number;
  category: string;
}

interface DailyRevenue {
  label: string;
  revenue: number;
}

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-analytics.component.html',
  styleUrl: './admin-analytics.component.css'
})
export class AdminAnalyticsComponent implements OnInit {
  orders: Order[] = [];
  foodItems: FoodItem[] = [];
  loading = true;

  // KPI cards
  totalRevenue = 0;
  totalOrders = 0;
  avgOrderValue = 0;
  activeMenuItems = 0;
  deliveredOrders = 0;
  cancelledOrders = 0;
  pendingOrders = 0;
  conversionRate = 0; // delivered / total

  // Category breakdown
  categoryRevenue: CategoryRevenue[] = [];
  maxCategoryRevenue = 0;

  // Top items
  topItems: TopItem[] = [];
  maxItemQty = 1;

  // Status distribution
  statusData: { status: string; count: number; color: string; percent: number }[] = [];

  // Daily revenue (last 14 days)
  dailyRevenue: DailyRevenue[] = [];
  maxDailyRevenue = 1;

  // Category colors palette
  private catColors = ['#ff6b35', '#5b73e8', '#28a745', '#ffc107', '#17a2b8', '#e83e8c', '#6f42c1', '#fd7e14'];

  constructor(
    private orderService: OrderService,
    private foodItemService: FoodItemService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    let ordersLoaded = false;
    let itemsLoaded = false;

    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        ordersLoaded = true;
        if (itemsLoaded) this.calculate();
      },
      error: () => { ordersLoaded = true; if (itemsLoaded) this.calculate(); }
    });

    this.foodItemService.getAllFoodItems().subscribe({
      next: (items) => {
        this.foodItems = items;
        itemsLoaded = true;
        if (ordersLoaded) this.calculate();
      },
      error: () => { itemsLoaded = true; if (ordersLoaded) this.calculate(); }
    });
  }

  calculate(): void {
    this.loading = false;

    // KPI
    this.totalOrders = this.orders.length;
    this.totalRevenue = this.orders.reduce((s, o) => s + o.totalPrice, 0);
    this.avgOrderValue = this.totalOrders > 0 ? this.totalRevenue / this.totalOrders : 0;
    this.activeMenuItems = this.foodItems.filter(f => f.available).length;
    this.deliveredOrders = this.orders.filter(o => o.status === 'DELIVERED').length;
    this.cancelledOrders = this.orders.filter(o => o.status === 'CANCELLED').length;
    this.pendingOrders = this.orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
    this.conversionRate = this.totalOrders > 0
      ? Math.round((this.deliveredOrders / this.totalOrders) * 100) : 0;

    this.calcCategoryRevenue();
    this.calcTopItems();
    this.calcStatusDistribution();
    this.calcDailyRevenue();
  }

  private calcCategoryRevenue(): void {
    // Build food id -> category map
    const idToCat = new Map<number, string>();
    this.foodItems.forEach(f => idToCat.set(f.id!, f.category || 'Uncategorized'));

    const catMap = new Map<string, { revenue: number; orders: Set<number> }>();
    this.orders.forEach(order => {
      order.items.forEach(item => {
        const cat = idToCat.get(item.foodItemId) || 'Uncategorized';
        const entry = catMap.get(cat) || { revenue: 0, orders: new Set<number>() };
        entry.revenue += item.price || 0;
        entry.orders.add(order.id);
        catMap.set(cat, entry);
      });
    });

    const totalRev = [...catMap.values()].reduce((s, v) => s + v.revenue, 0) || 1;
    this.categoryRevenue = [...catMap.entries()]
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .map(([category, data], i) => ({
        category,
        revenue: data.revenue,
        orders: data.orders.size,
        percent: Math.round((data.revenue / totalRev) * 100),
        color: this.catColors[i % this.catColors.length]
      }));
    this.maxCategoryRevenue = Math.max(...this.categoryRevenue.map(c => c.revenue), 1);
  }

  private calcTopItems(): void {
    const itemMap = new Map<number, { name: string; quantity: number; revenue: number; category: string }>();
    const idToCat = new Map<number, string>();
    this.foodItems.forEach(f => idToCat.set(f.id!, f.category || ''));

    this.orders.forEach(order => {
      order.items.forEach(item => {
        const existing = itemMap.get(item.foodItemId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.price || 0;
        } else {
          itemMap.set(item.foodItemId, {
            name: item.foodItemName || `Item #${item.foodItemId}`,
            quantity: item.quantity,
            revenue: item.price || 0,
            category: idToCat.get(item.foodItemId) || ''
          });
        }
      });
    });

    this.topItems = [...itemMap.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 8);
    this.maxItemQty = Math.max(...this.topItems.map(t => t.quantity), 1);
  }

  private calcStatusDistribution(): void {
    const statusColors: Record<string, string> = {
      'PENDING': '#f0ad4e', 'CONFIRMED': '#5bc0de', 'PREPARING': '#5cb85c',
      'READY': '#0275d8', 'DELIVERED': '#28a745', 'CANCELLED': '#dc3545'
    };
    const statusMap = new Map<string, number>();
    this.orders.forEach(o => statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1));
    const total = this.totalOrders || 1;
    this.statusData = [...statusMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([status, count]) => ({
        status, count,
        color: statusColors[status] || '#888',
        percent: Math.round((count / total) * 100)
      }));
  }

  private calcDailyRevenue(): void {
    const days: DailyRevenue[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push({
        label: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        revenue: 0
      });
    }

    this.orders.forEach(order => {
      if (!order.createdAt) return;
      const oDate = new Date(order.createdAt);
      const oLabel = oDate.toLocaleDateString('en', { month: 'short', day: 'numeric' });
      const found = days.find(d => d.label === oLabel);
      if (found) found.revenue += order.totalPrice;
    });

    this.dailyRevenue = days;
    this.maxDailyRevenue = Math.max(...days.map(d => d.revenue), 1);
  }

  getBarHeight(value: number, max: number): string {
    return Math.max((value / max) * 100, 3) + '%';
  }

  getBarWidth(value: number, max: number): string {
    return Math.max((value / max) * 100, 4) + '%';
  }
}
