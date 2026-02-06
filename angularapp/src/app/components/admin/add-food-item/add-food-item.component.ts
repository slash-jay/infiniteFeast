import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FoodItemService } from '../../../services/food-item.service';
import { FoodItem } from '../../../models/food-item.model';

@Component({
  selector: 'app-add-food-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-food-item.component.html',
  styleUrl: './add-food-item.component.css'
})
export class AddFoodItemComponent implements OnInit {
  foodItem: FoodItem = {
    name: '',
    description: '',
    price: 0,
    category: '',
    imageUrl: '',
    available: true
  };
  isEditMode = false;
  editId: number | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';

  categories = ['Starters', 'Main Course', 'Desserts', 'Beverages', 'Snacks', 'Biryani', 'Breads'];

  constructor(
    private foodItemService: FoodItemService,
    public router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.editId = +id;
      this.foodItemService.getFoodItemById(this.editId).subscribe({
        next: (item) => this.foodItem = item,
        error: () => this.errorMessage = 'Failed to load food item'
      });
    }
  }

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';

    if (this.isEditMode && this.editId) {
      this.foodItemService.updateFoodItem(this.editId, this.foodItem).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/admin/dashboard']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Failed to update food item';
        }
      });
    } else {
      this.foodItemService.createFoodItem(this.foodItem).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/admin/dashboard']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Failed to add food item';
        }
      });
    }
  }
}
