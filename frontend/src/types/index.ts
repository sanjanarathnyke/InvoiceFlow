export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue" | "cancelled";

export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "credit_card"
  | "cheque"
  | "other";

export type LetterheadLayout = "left" | "center" | "split";

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  token?: string;
  user?: User;
}

export interface Company {
  id: number;
  userId: number;
  name: string;
  address?: string | null;
  phone?: string | null;
  mobileNumber?: string | null;
  email?: string | null;
  taxNumber?: string | null;
  image?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Customer {
  id: number;
  userId: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  image?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: number;
  userId: number;
  name: string;
  description?: string | null;
  price: string | number;
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceItem {
  id?: number;
  invoiceId?: number;
  productId?: number | null;
  name: string;
  description?: string | null;
  quantity: number;
  unitPrice: string | number;
  total: string | number;
  Product?: Pick<Product, "id" | "name"> | null;
}

export interface Invoice {
  id: number;
  userId: number;
  companyId: number;
  customerId: number;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus | string;
  subtotal: string | number;
  tax: string | number;
  total: string | number;
  Customer?: Partial<Customer> | null;
  Company?: Partial<Company> | null;
  InvoiceItems?: InvoiceItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  id: number;
  invoiceId: number;
  userId: number;
  amount: string | number;
  method: PaymentMethod | string;
  reference?: string | null;
  paymentDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Letterhead {
  id: number;
  userId: number;
  companyId: number;
  logo?: string | null;
  bannerImage?: string | null;
  tagline?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  layout?: LetterheadLayout | string | null;
  showLogo?: boolean;
  showTaxNumber?: boolean;
  footerText?: string | null;
  termsText?: string | null;
  bankName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIBAN?: string | null;
  bankSWIFT?: string | null;
  showBankDetails?: boolean;
  Company?: Pick<Company, "id" | "name" | "image"> | null;
  createdAt?: string;
  updatedAt?: string;
}
