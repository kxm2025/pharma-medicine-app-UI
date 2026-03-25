import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Medicine } from '../../models/medicine.model';
import { MedicineService } from '../../services/medicine';

@Component({
  selector: 'app-medicine-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './medicine-list.html',
  styleUrl: './medicine-list.css',
})
export class MedicineList implements OnInit {
  medicines: Medicine[] = [];
  filteredMedicines: Medicine[] = [];
  searchTerm: string = '';
  errorMessage: string = '';

  constructor(private medicineService: MedicineService) {}

  ngOnInit(): void {
    this.loadMedicines();
  }

  loadMedicines(): void {
    this.errorMessage = '';
    
    this.medicineService.getMedicines().subscribe(
      data => {
        if (data && Array.isArray(data)) {
          // Convert expiryDate strings to Date objects
          this.medicines = data.map(medicine => ({
            ...medicine,
            expiryDate: new Date(medicine.expiryDate)
          }));
          this.filteredMedicines = this.medicines;
        } else {
          console.warn('Component: Data is not an array:', data);
          this.medicines = [];
          this.filteredMedicines = [];
          this.errorMessage = 'Invalid response format from server';
        }
      },
      error => {
        console.error('Component: Error loading medicines:', error);
        this.medicines = [];
        this.filteredMedicines = [];
        
        if (!error.status || error.status === 0) {
          this.errorMessage = 'Cannot connect to API. Ensure the API is running on https://localhost:7061';
        } else if (error.status === 404) {
          this.errorMessage = 'API endpoint not found. Check endpoint: /api/Medicines/GetMedicines';
        } else if (error.status === 500) {
          this.errorMessage = 'Server error. Check the .NET API server logs';
        } else {
          this.errorMessage = `Error loading medicines: ${error.message || 'Unknown error'}`;
        }
      }
    );
  }

  onSearch(): void {
    if (this.searchTerm) {
      this.filteredMedicines = this.medicines.filter(m =>
        m.fullName.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    } else {
      this.filteredMedicines = this.medicines;
    }
  }

  getRowClass(medicine: Medicine): string {
    const today = new Date();
    const expiryDate = new Date(medicine.expiryDate);
    const daysToExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (daysToExpiry < 30) {
      return 'expiry-warning';
    }
    if (medicine.quantity < 10) {
      return 'low-stock';
    }
    return '';
  }
}
