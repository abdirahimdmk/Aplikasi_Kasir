export interface Product {
  id: string;
  barcode: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  unit: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discount: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment: number;
  change: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'ewallet';
  customerName: string;
  cashierName: string;
  createdAt: string;
}

export interface DailyReport {
  date: string;
  totalTransactions: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalItems: number;
  transactions: Transaction[];
}
