/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'User';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  purchasePrice: number;
  salePrice: number;
  stock: number;
  description: string;
  minStock?: number;
  supplierId?: string;
}

export interface Supplier {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  suppliedProducts: string;
  paymentTerms: string;
}

export type InvoiceType = 'Sale' | 'Purchase';

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number; // Purchase or Sale price at the time
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: InvoiceType;
  date: string;
  entityId: string; // SupplierId or CustomerName
  entityName: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  sellerId: string;
}

export type ActivityType = 
  | 'PRODUCT_ADD' 
  | 'PRODUCT_UPDATE' 
  | 'PRODUCT_DELETE' 
  | 'INVOICE_CREATE' 
  | 'INVOICE_DELETE' 
  | 'INVOICE_PREPARE'
  | 'LOGIN';

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  type: ActivityType;
  details: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
}

export interface AppSettings {
  excelPath: string | null;
  lastBackup?: string;
}
