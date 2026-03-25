import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Sale } from '../../models/sale.model';
import { Medicine } from '../../models/medicine.model';
import { SaleService } from '../../services/sale';
import { MedicineService } from '../../services/medicine';

@Component({
  selector: 'app-sales',
  imports: [CommonModule, FormsModule],
  templateUrl: './sales.html',
  styleUrl: './sales.css',
})
export class Sales implements OnInit {
  sales: Sale[] = [];
  medicines: Medicine[] = [];
  newSale: Sale = {
    medicineName: '',
    quantitySold: 0,
    saleDate: new Date().toISOString().split('T')[0],
    salePrice: 0
  };
  errorMessage: string = '';

  constructor(private saleService: SaleService, private medicineService: MedicineService) {}

  ngOnInit(): void {
    this.saleService.getSales().subscribe({
      next: data => {
        this.sales = data;
      },
      error: err => {
        console.error('Error loading sales:', err);
        this.errorMessage = 'Failed to load sales from API.';
      }
    });
    this.medicineService.getMedicines().subscribe(data => {
      console.log('Sales - Medicines loaded:', data);
      if (data && Array.isArray(data)) {
        // Convert expiryDate strings to Date objects
        this.medicines = data.map(medicine => ({
          ...medicine,
          expiryDate: new Date(medicine.expiryDate)
        }));
        console.log('Sales - Processed medicines:', this.medicines);
      } else {
        console.warn('Sales - Data is not an array:', data);
        this.medicines = [];
      }
    });
  }

  onSubmit(): void {
    console.log('onSubmit called');
    this.errorMessage = '';
    if (!this.newSale.medicineName) {
      this.errorMessage = 'Please select a medicine.';
      return;
    }
    if (this.newSale.quantitySold <= 0) {
      this.errorMessage = 'Quantity sold must be greater than 0.';
      return;
    }
    if (this.newSale.salePrice <= 0) {
      this.errorMessage = 'Sale price must be greater than 0.';
      return;
    }
    console.log('Validation passed, calling API');
    this.saleService.addSale(this.newSale).subscribe({
      next: () => {
        console.log('Sale added successfully');
        this.saleService.getSales().subscribe({
          next: data => {
            this.sales = data;
            this.newSale = {
              medicineName: '',
              quantitySold: 0,
              saleDate: new Date().toISOString().split('T')[0],
              salePrice: 0
            };
          },
          error: err => {
            console.error('Error reloading sales:', err);
            this.errorMessage = 'Sale added, but failed to reload list.';
          }
        });
      },
      error: err => {
        console.error('Error adding sale:', err);
        this.errorMessage = 'Failed to add sale. Please check the API.';
      }
    });
  }
}
