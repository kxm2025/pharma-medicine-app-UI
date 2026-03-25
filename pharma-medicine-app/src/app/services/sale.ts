import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Sale } from '../models/sale.model';

@Injectable({
  providedIn: 'root',
})
export class SaleService {
  private apiUrl = 'https://localhost:7061/api/Sales';

  constructor(private http: HttpClient) {}

  getSales(): Observable<Sale[]> {
    return this.http.get<Sale[]>(`${this.apiUrl}/GetAllSales`).pipe(
      map(sales => sales.map(sale => ({
        ...sale,
        saleDate: new Date(sale.saleDate).toISOString().split('T')[0]
      })))
    );
  }

  addSale(sale: Sale): Observable<any> {
    return this.http.post(`${this.apiUrl}/AddSales`, sale);
  }
}
