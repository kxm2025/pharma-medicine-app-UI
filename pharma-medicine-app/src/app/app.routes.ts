import { Routes } from '@angular/router';
import { MedicineList } from './components/medicine-list/medicine-list';
import { AddMedicine } from './components/add-medicine/add-medicine';
import { Sales } from './components/sales/sales';

export const routes: Routes = [
  { path: '', component: MedicineList, pathMatch: 'full' },
  { path: 'medicines', component: MedicineList },
  { path: 'add-medicine', component: AddMedicine },
  { path: 'sales', component: Sales }
];
