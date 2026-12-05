export type UserRole = 'customer' | 'shopkeeper' | 'vendor' | 'manager';

export interface User {
  id: string; // Unique ID (e.g. CUST-8421 for customers, STF-102 for staff, VND-501 for vendor, MGR-001 for manager)
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  address?: string;
  city?: string;
  zipCode?: string;
  bio?: string;
  favoriteGenres?: string[];
  readingGoal?: number; // e.g. 25 books/year
  membershipCredits: number; // Accrued credits balance in Indian Rupees (₹1 = 1 credit)
  vendorCompany?: string; // For vendors
  staffTitle?: string; // For shopkeeper/manager
  joinedDate: string;
  password?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  price: number;
  originalPrice?: number;
  genre: 'Fiction' | 'Philosophy' | 'Science & Tech' | 'History & Biography' | 'Poetry & Art' | 'Classics';
  cover: string;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  synopsis: string;
  sampleExcerpt: string;
  publisher: string;
  format: 'Hardcover' | 'Paperback' | 'Collector Edition';
  featured?: boolean;
  bestseller?: boolean;
  newRelease?: boolean;
  shelfLocation: string; // e.g. "Section B · Shelf 4"
  supplierCost: number;
  lowStock?: boolean;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

export type PaymentMethod = 'Card' | 'UPI/Digital Wallet' | 'Cash';

export interface OrderItem {
  bookId: string;
  title: string;
  author: string;
  isbn: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string; // e.g. ORD-9481
  customerId: string; // Link to unique Customer ID
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  creditsUsed: number;
  tax: number;
  total: number;
  creditsEarned: number; // 5% of subtotal
  paymentMethod: PaymentMethod;
  paymentDetails?: string; // e.g. "UPI ID: alex@oksbi" or "Card ending in 4242" or "Cash On Counter"
  paymentStatus?: string;
  transactionReference?: string;
  status: 'Completed' | 'Processing' | 'Ready for Pickup' | 'Cancelled';
  createdAt: string;
  handledByRole: 'Customer Self-Checkout' | 'Shopkeeper POS Terminal';
  invoiceNumber: string;
}

export interface CustomerDemand {
  id: string; // e.g. DMD-302
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  bookTitle: string;
  bookAuthor: string;
  isbn?: string;
  genre?: string;
  notes?: string;
  urgency: 'Standard' | 'Urgent Priority' | 'Collector Edition';
  status: 'Pending Review' | 'Order Placed with Vendor' | 'Arrived in Stock' | 'Customer Notified';
  createdAt: string;
  vendorPoNumber?: string;
}

export interface SupplyShipmentItem {
  bookId: string;
  bookTitle: string;
  isbn: string;
  quantity: number;
  unitWholesaleCost: number;
}

export interface SupplyShipment {
  id: string; // e.g. SHP-772
  vendorId: string;
  vendorCompany: string;
  items: SupplyShipmentItem[];
  totalWholesaleValue: number;
  status: 'Dispatched by Vendor' | 'In Transit' | 'Arrived at Store' | 'Accepted into Stock';
  trackingNumber: string;
  carrier?: string;
  dispatchDate: string;
  estimatedDeliveryDate?: string;
  receivedDate?: string;
  notes?: string;
  purchaseOrderId?: string;
}

export type VendorOrderStatus =
  | 'Pending Confirmation'
  | 'Order Confirmed'
  | 'Dispatched'
  | 'In Transit'
  | 'Delivered to Store'
  | 'Accepted into Stock'
  | 'Declined';

export interface VendorOrderItem {
  bookId: string;
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  unitWholesalePrice: number;
  totalPrice: number;
}

export interface VendorOrder {
  id: string; // e.g. PO-2026-904
  orderNumber: string;
  placedByRole: 'Shopkeeper' | 'Manager';
  placedByName: string;
  placedById: string;
  vendorId: string;
  vendorCompany: string;
  items: VendorOrderItem[];
  totalQuantity: number;
  totalAmount: number;
  status: VendorOrderStatus;
  priority: 'Standard' | 'Urgent Priority' | 'Backlog Restock';
  orderDate: string;
  expectedDeliveryDate?: string;
  confirmedDate?: string;
  dispatchDate?: string;
  deliveredDate?: string;
  carrier?: string;
  trackingNumber?: string;
  notes?: string;
  vendorNotes?: string;
  linkedDemandId?: string;
}

export interface Review {
  id: string;
  bookId?: string;
  bookTitle?: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface SalesAnalytics {
  totalRevenue: number;
  totalOrders: number;
  totalBooksSold: number;
  totalCreditsIssued: number;
  genreBreakdown: Record<string, number>;
  paymentBreakdown: Record<PaymentMethod, number>;
}
