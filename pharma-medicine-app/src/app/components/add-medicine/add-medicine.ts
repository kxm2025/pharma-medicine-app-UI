import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { Medicine } from '../../models/medicine.model';
import { MedicineService } from '../../services/medicine';

@Component({
  selector: 'app-add-medicine',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-medicine.html',
  styleUrl: './add-medicine.css',
})
export class AddMedicine {
  medicine: Medicine = {
    id: 0,
    fullName: '',
    notes: '',
    expiryDate: new Date(),
    quantity: 0,
    price: 0,
    brand: ''
  };
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private medicineService: MedicineService, private router: Router) {}

  onSubmit(form: NgForm): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!form.valid) {
      this.errorMessage = 'Please complete all required fields correctly before submitting.';
      return;
    }

    const medicineToSubmit = {
      ...this.medicine,
      expiryDate: new Date(this.medicine.expiryDate)
    };

    this.medicineService.addMedicine(medicineToSubmit).subscribe({
      next: () => {
        this.successMessage = 'Medicine added successfully';
        window.alert('Medicine added successfully');
        this.medicine = {
          id: 0,
          fullName: '',
          notes: '',
          expiryDate: new Date(),
          quantity: 0,
          price: 0,
          brand: ''
        };
        form.resetForm({
          id: 0,
          fullName: '',
          notes: '',
          expiryDate: new Date(),
          quantity: 0,
          price: 0,
          brand: ''
        });

        setTimeout(() => {
          this.successMessage = '';
          this.router.navigate(['/medicines']);
        }, 1200);
      },
      error: (err) => {
        console.error('Add medicine failed', err);
        this.errorMessage = 'Failed to add medicine. Please try again.';
      }
    });
  }
}
