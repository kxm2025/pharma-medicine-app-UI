import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, timeout, retry } from 'rxjs/operators';
import { Medicine } from '../models/medicine.model';

@Injectable({
  providedIn: 'root',
})
export class MedicineService {
  // Updated to use HTTPS and correct plural endpoint
  private apiUrl = 'https://localhost:7061/api/Medicines';

  constructor(private http: HttpClient) {}

  getMedicines(): Observable<Medicine[]> {
    console.log('Fetching medicines from:', `${this.apiUrl}/GetMedicines`);
    
    return this.http.get<any>(`${this.apiUrl}/GetMedicines`).pipe(
      timeout(10000),
      retry(1),
      map(response => {
        console.log('Raw API Response:', response);
        console.log('Response type:', typeof response);
        console.log('Is Array:', Array.isArray(response));
        
        // Handle if response is already an array or wrapped in a data property
        let dataArray: any[] = [];
        
        if (Array.isArray(response)) {
          dataArray = response;
        } else if (response?.value && Array.isArray(response.value)) {
          // Common pattern for .NET APIs
          dataArray = response.value;
        } else if (response?.data && Array.isArray(response.data)) {
          dataArray = response.data;
        } else if (response?.medicines && Array.isArray(response.medicines)) {
          dataArray = response.medicines;
        } else if (response !== null && response !== undefined) {
          // Try to extract array from unknown object
          const values = Object.values(response);
          if (values.length > 0 && Array.isArray(values[0])) {
            dataArray = values[0];
          } else {
            dataArray = [response];
          }
        }
        
        console.log('Parsed Data Array:', dataArray);
        console.log('Array length:', dataArray.length);
        
        if (!dataArray || dataArray.length === 0) {
          console.warn('Empty response from API');
        }
        
        return dataArray;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Full error object:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error details:', error.error);
        
        if (error.status === 0) {
          console.error('Network error - could be CORS issue or API not running at https://localhost:7061');
        } else if (error.status === 404) {
          console.error('Endpoint not found. Verify the API path is /api/Medicines/GetMedicines');
        } else if (error.status === 500) {
          console.error('Server error. Check the .NET API logs');
        }
        
        return of([]);
      })
    );
  }

  addMedicine(medicine: Medicine): Observable<any> {
    const endpoint = `${this.apiUrl}/AddMedicines`;
    console.log('Adding single medicine at:', endpoint);
    console.log('Medicine data:', medicine);
    
    return this.http.post(endpoint, [medicine]).pipe(        // send as list to match API signature
      timeout(10000),
      catchError((error: HttpErrorResponse) => {
        console.error('Error adding medicine:', error);
        return throwError(() => error);
      })
    );
  }

  addMedicines(medicines: Medicine[]): Observable<any> {
    const endpoint = `${this.apiUrl}/AddMedicines`;
    console.log('Adding medicine batch at:', endpoint);
    console.log('Medicines payload length:', medicines.length);

    return this.http.post(endpoint, medicines).pipe(
      timeout(10000),
      catchError((error: HttpErrorResponse) => {
        console.error('Error adding medicines batch:', error);
        return throwError(() => error);
      })
    );
  }

  // For now, keep in-memory for update/delete if needed
  private medicines: Medicine[] = [];

  updateMedicine(medicine: Medicine): void {
    const index = this.medicines.findIndex(m => m.id === medicine.id);
    if (index !== -1) {
      this.medicines[index] = medicine;
    }
  }

  deleteMedicine(id: number): void {
    this.medicines = this.medicines.filter(m => m.id !== id);
  }
}
