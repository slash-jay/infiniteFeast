import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../services/order.service';
import { Order } from '../../../models/order.model';

interface MonthlyData {
  label: string;
  orders: number;
  spent: number;
}

@Component({
  selector: 'app-order-metrics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-metrics.component.html',
  styleUrl: './order-metrics.component.css'
})
export class OrderMetricsComponent implements OnInit {
  orders: Order[] = [];
  loading = true;

  // Summary stats
  totalOrders = 0;
  totalSpent = 0;
  averageOrderValue = 0;
  deliveredCount = 0;
  cancelledCount = 0;
  pendingCount = 0;

  // Top items
  topItems: { name: string; count: number }[] = [];

  // Monthly chart data
  monthlyData: MonthlyData[] = [];
  maxMonthlySpent = 0;
  maxMonthlyOrders = 0;

  // Status distribution
  statusData: { status: string; count: number; color: string; percent: number }[] = [];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.calculateMetrics();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  calculateMetrics(): void {
    this.totalOrders = this.orders.length;
    this.totalSpent = this.orders.reduce((sum, o) => sum + o.totalPrice, 0);
    this.averageOrderValue = this.totalOrders > 0 ? this.totalSpent / this.totalOrders : 0;
    this.deliveredCount = this.orders.filter(o => o.status === 'DELIVERED').length;
    this.cancelledCount = this.orders.filter(o => o.status === 'CANCELLED').length;
    this.pendingCount = this.orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'PREPARING' || o.status === 'READY').length;

    // Top ordered items
    const itemMap = new Map<string, number>();
    this.orders.forEach(order => {
      order.items.forEach(item => {
        const name = item.foodItemName || `Item #${item.foodItemId}`;
        itemMap.set(name, (itemMap.get(name) || 0) + item.quantity);
      });
    });
    this.topItems = [...itemMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    // Monthly breakdown (last 6 months)
    this.calculateMonthlyData();

    // Status distribution
    this.calculateStatusDistribution();
  }

  calculateMonthlyData(): void {
    const now = new Date();
    const months: MonthlyData[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        orders: 0,
        spent: 0
      });
    }

    this.orders.forEach(order => {
      if (!order.createdAt) return;
      const orderDate = new Date(order.createdAt);
      months.forEach(m => {
        const [mon, yr] = m.label.split(' ');
        const monthDate = new Date(`1 ${mon} 20${yr}`);
        if (orderDate.getMonth() === monthDate.getMonth() && orderDate.getFullYear() === monthDate.getFullYear()) {
          m.orders++;
          m.spent += order.totalPrice;
        }
      });
    });

    this.monthlyData = months;
    this.maxMonthlySpent = Math.max(...months.map(m => m.spent), 1);
    this.maxMonthlyOrders = Math.max(...months.map(m => m.orders), 1);
  }

  calculateStatusDistribution(): void {
    const statusColors: Record<string, string> = {
      'PENDING': '#f0ad4e',
      'CONFIRMED': '#5bc0de',
      'PREPARING': '#5cb85c',
      'READY': '#0275d8',
      'DELIVERED': '#28a745',
      'CANCELLED': '#dc3545'
    };
    const statusMap = new Map<string, number>();
    this.orders.forEach(o => {
      statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
    });
    const total = this.orders.length || 1;
    this.statusData = [...statusMap.entries()].map(([status, count]) => ({
      status,
      count,
      color: statusColors[status] || '#888',
      percent: Math.round((count / total) * 100)
    }));
  }

  getBarHeight(value: number, max: number): string {
    return Math.max((value / max) * 100, 4) + '%';
  }
}
