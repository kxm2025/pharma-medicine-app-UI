export interface Medicine {
  id?: number;
  fullName: string;
  notes: string;
  expiryDate: Date;
  quantity: number;
  price: number;
  brand: string;
}