import {
  Book,
  CustomerDemand,
  Order,
  Review,
  SupplyShipment,
  User,
  UserRole,
  VendorOrder,
  VendorOrderStatus
} from '../types';

const TOKEN_STORAGE_KEY = 'alexandria_jwt';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {}
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}

export interface ReportSummary {
  totalRevenue: number;
  totalOrders: number;
  totalBooksSold: number;
  totalCreditsIssued: number;
  genreBreakdown: Record<string, number>;
  paymentBreakdown: Record<string, number>;
  bestSellingBooks: {
    bookId: string;
    title: string;
    author: string;
    isbn: string;
    unitsSold: number;
    totalRevenue: number;
  }[];
  lowStockAlertCount: number;
}

export interface InventoryTransactionRecord {
  id: number;
  bookId: string;
  bookTitle: string;
  transactionType: string;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  referenceId: string;
  notes: string;
  performedBy: string;
  createdAt: string;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.fieldErrors) {
        const firstErr = Object.values(errBody.fieldErrors)[0];
        message = typeof firstErr === 'string' ? firstErr : errBody.message || message;
      } else if (errBody?.message) {
        message = errBody.message;
      }
    } catch {}
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const bookshopApi = {
  // Health
  health: () => apiRequest<{ status: string }>('/health'),

  // Auth
  login: (email: string, password?: string, expectedRole?: UserRole) =>
    apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, expectedRole })
    }),

  signup: (payload: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    phone?: string;
    address?: string;
    city?: string;
    zipCode?: string;
    vendorCompany?: string;
  }) =>
    apiRequest<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  demoLogin: (role: UserRole) =>
    apiRequest<AuthResponse>('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role })
    }),

  me: () => apiRequest<User>('/auth/me'),

  getAccountsDirectory: () => apiRequest<User[]>('/auth/accounts'),

  // Books
  getBooks: () => apiRequest<Book[]>('/books'),

  searchBooks: (q?: string, category?: string, inStockOnly?: boolean) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (inStockOnly) params.set('inStockOnly', 'true');
    return apiRequest<Book[]>(`/books/search?${params.toString()}`);
  },

  addBook: (book: Omit<Book, 'id'>) =>
    apiRequest<Book>('/books', {
      method: 'POST',
      body: JSON.stringify(book)
    }),

  updateBook: (bookId: string, book: Partial<Book>) =>
    apiRequest<Book>(`/books/${encodeURIComponent(bookId)}`, {
      method: 'PUT',
      body: JSON.stringify(book)
    }),

  updateBookStock: (bookId: string, stock: number, notes?: string) =>
    apiRequest<Book>(`/books/${encodeURIComponent(bookId)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock, notes })
    }),

  deleteBook: (bookId: string) =>
    apiRequest<{ message: string; id: string }>(`/books/${encodeURIComponent(bookId)}`, {
      method: 'DELETE'
    }),

  // Inventory
  getLowStockAlerts: () => apiRequest<Book[]>('/inventory/low-stock'),
  getInventoryTransactions: () => apiRequest<InventoryTransactionRecord[]>('/inventory/transactions'),

  // Customers
  getCustomers: () => apiRequest<User[]>('/customers'),
  searchCustomers: (q: string) => apiRequest<User[]>(`/customers/search?q=${encodeURIComponent(q)}`),
  getCustomerById: (id: string) => apiRequest<User>(`/customers/${encodeURIComponent(id)}`),
  updateCustomer: (id: string, updates: Partial<User>) =>
    apiRequest<User>(`/customers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Orders & Payments
  getOrders: () => apiRequest<Order[]>('/orders'),
  createOrder: (payload: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    items: { bookId: string; quantity: number }[];
    creditsUsed: number;
    paymentMethod: string;
    paymentDetails?: string;
    handledByRole: string;
  }) =>
    apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  cancelOrder: (orderId: string) =>
    apiRequest<Order>(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'PUT'
    }),

  // Demands
  getDemands: () => apiRequest<CustomerDemand[]>('/demands'),
  createDemand: (payload: Omit<CustomerDemand, 'id' | 'status' | 'createdAt'>) =>
    apiRequest<CustomerDemand>('/demands', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateDemandStatus: (id: string, status: CustomerDemand['status'], vendorPoNumber?: string) =>
    apiRequest<CustomerDemand>(`/demands/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, vendorPoNumber })
    }),

  // Vendor Orders
  getVendorOrders: () => apiRequest<VendorOrder[]>('/vendor-orders'),
  createVendorOrder: (payload: Omit<VendorOrder, 'id' | 'orderNumber' | 'status' | 'orderDate'>) =>
    apiRequest<VendorOrder>('/vendor-orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateVendorOrderStatus: (
    orderId: string,
    status: VendorOrderStatus,
    details?: {
      confirmedItems?: { bookId: string; quantity: number; unitWholesalePrice: number }[];
      carrier?: string;
      trackingNumber?: string;
      vendorNotes?: string;
      expectedDeliveryDate?: string;
    }
  ) =>
    apiRequest<VendorOrder>(`/vendor-orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, ...details })
    }),
  acceptVendorOrder: (orderId: string) =>
    apiRequest<{ vendorOrder: VendorOrder; shipment: SupplyShipment }>(
      `/vendor-orders/${encodeURIComponent(orderId)}/accept`,
      {
        method: 'POST'
      }
    ),

  // Shipments
  getShipments: () => apiRequest<SupplyShipment[]>('/shipments'),
  createShipment: (payload: Omit<SupplyShipment, 'id'>) =>
    apiRequest<SupplyShipment>('/shipments', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  acceptShipment: (shipmentId: string) =>
    apiRequest<SupplyShipment>(`/shipments/${encodeURIComponent(shipmentId)}/accept`, {
      method: 'POST'
    }),
  acceptAllShipments: () =>
    apiRequest<{ acceptedCount: number; shipments: SupplyShipment[] }>('/shipments/accept-all', {
      method: 'POST'
    }),

  // Reviews
  getReviews: () => apiRequest<Review[]>('/reviews'),
  createReview: (payload: Omit<Review, 'id' | 'createdAt'>) =>
    apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Reports
  getReportSummary: () => apiRequest<ReportSummary>('/reports/summary')
};
