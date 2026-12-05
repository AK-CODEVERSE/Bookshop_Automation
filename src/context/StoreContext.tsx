import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  UserRole,
  Book,
  CartItem,
  Order,
  CustomerDemand,
  SupplyShipment,
  Review,
  VendorOrder,
  VendorOrderStatus
} from '../types';
import {
  DEMO_USERS,
  INITIAL_BOOKS,
  INITIAL_ORDERS,
  INITIAL_DEMANDS,
  INITIAL_SHIPMENTS,
  INITIAL_REVIEWS,
  INITIAL_VENDOR_ORDERS
} from '../data/initialData';
import { bookshopApi, getAuthToken, setAuthToken } from '../api/client';

interface StoreContextType {
  currentUser: User | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  registeredUsers: User[];
  isLoadingData: boolean;
  refreshBackendData: () => Promise<void>;
  login: (email: string, role?: UserRole, password?: string) => Promise<User | null>;
  logout: () => void;
  signUp: (data: {
    name: string;
    email: string;
    role?: UserRole;
    password?: string;
    phone?: string;
    address?: string;
    city?: string;
    zipCode?: string;
    bio?: string;
    favoriteGenres?: string[];
    avatar?: string;
    vendorCompany?: string;
  }) => Promise<User | null>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  lookupCustomer: (idOrQuery: string) => Promise<User | null>;

  // Books & Stock
  books: Book[];
  updateBookStock: (bookId: string, newStock: number) => Promise<void>;
  updateBook: (bookId: string, partial: Partial<Book>) => Promise<void>;
  addBook: (newBook: Omit<Book, 'id'>) => Promise<Book | null>;
  deleteBook: (bookId: string) => Promise<void>;

  // Cart
  cart: CartItem[];
  addToCart: (book: Book, quantity?: number) => { added: number; totalInCart: number; capped: boolean };
  removeFromCart: (bookId: string) => void;
  updateCartQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;

  // Orders & Billing
  orders: Order[];
  createOrder: (orderData: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    items: { bookId: string; title: string; author: string; isbn: string; price: number; quantity: number }[];
    subtotal: number;
    creditsUsed: number;
    tax: number;
    total: number;
    creditsEarned: number;
    paymentMethod: Order['paymentMethod'];
    paymentDetails?: string;
    handledByRole: Order['handledByRole'];
  }) => Promise<Order | null>;
  cancelOrder: (orderId: string) => Promise<void>;

  // Customer Demands / Out of stock requests
  demands: CustomerDemand[];
  addCustomerDemand: (data: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    bookTitle: string;
    bookAuthor: string;
    isbn?: string;
    genre?: string;
    notes?: string;
    urgency: CustomerDemand['urgency'];
  }) => Promise<CustomerDemand | null>;
  updateDemandStatus: (id: string, status: CustomerDemand['status'], vendorPoNumber?: string) => Promise<void>;

  // Vendor Purchase Orders
  vendorOrders: VendorOrder[];
  createVendorOrder: (orderData: Omit<VendorOrder, 'id' | 'orderNumber' | 'status' | 'orderDate'>) => Promise<VendorOrder | null>;
  confirmVendorOrder: (
    orderId: string,
    updates?: {
      confirmedItems?: { bookId: string; quantity: number; unitWholesalePrice: number }[];
      carrier?: string;
      trackingNumber?: string;
      expectedDeliveryDate?: string;
      vendorNotes?: string;
    }
  ) => Promise<void>;
  updateVendorOrderStatus: (
    orderId: string,
    status: VendorOrderStatus,
    details?: { carrier?: string; trackingNumber?: string; vendorNotes?: string; expectedDeliveryDate?: string }
  ) => Promise<void>;
  fulfillDemandWithVendorOrder: (
    demandId: string,
    bookTitle: string,
    bookAuthor: string,
    quantity: number,
    unitPrice: number,
    notes?: string
  ) => Promise<VendorOrder | null>;

  // Supply Shipments
  shipments: SupplyShipment[];
  createShipment: (data: Omit<SupplyShipment, 'id' | 'createdAt'>) => Promise<SupplyShipment | null>;
  acceptShipmentIntoInventory: (shipmentId: string) => Promise<void>;
  acceptVendorOrderIntoInventory: (orderId: string) => Promise<void>;
  acceptAllPendingShipments: () => Promise<void>;

  // Reviews
  reviews: Review[];
  addReview: (data: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;

  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('alexandria_user');
      return saved ? JSON.parse(saved) : DEMO_USERS.customer;
    } catch {
      return DEMO_USERS.customer;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState<User[]>(Object.values(DEMO_USERS));
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('alexandria_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [demands, setDemands] = useState<CustomerDemand[]>(INITIAL_DEMANDS);
  const [shipments, setShipments] = useState<SupplyShipment[]>(INITIAL_SHIPMENTS);
  const [vendorOrders, setVendorOrders] = useState<VendorOrder[]>(INITIAL_VENDOR_ORDERS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  }, []);

  // Persist user & cart cleanly
  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem('alexandria_user', JSON.stringify(currentUser));
      else localStorage.removeItem('alexandria_user');
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('alexandria_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Keep cart snapshots synchronized with live catalog prices & stock levels
  useEffect(() => {
    if (books.length === 0) return;
    setCart((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next: CartItem[] = [];
      for (const item of prev) {
        const live = books.find((b) => b.id === item.book.id);
        if (!live) {
          changed = true;
          continue;
        }
        if (live.stock <= 0) {
          changed = true;
          continue;
        }
        const cappedQty = Math.min(live.stock, Math.max(1, item.quantity));
        if (
          cappedQty !== item.quantity ||
          live.stock !== item.book.stock ||
          live.price !== item.book.price ||
          live.title !== item.book.title
        ) {
          changed = true;
          next.push({ book: live, quantity: cappedQty });
        } else {
          next.push(item);
        }
      }
      return changed ? next : prev;
    });
  }, [books]);

  const fetchAuthenticatedDatasets = useCallback(async () => {
    const [booksData, reviewsData, directoryData] = await Promise.all([
      bookshopApi.getBooks(),
      bookshopApi.getReviews(),
      bookshopApi.getAccountsDirectory()
    ]);
    setBooks(booksData);
    setReviews(reviewsData);
    setRegisteredUsers(directoryData);

    if (getAuthToken()) {
      const [ordersData, demandsData, vendorOrdersData, shipmentsData] = await Promise.all([
        bookshopApi.getOrders(),
        bookshopApi.getDemands(),
        bookshopApi.getVendorOrders(),
        bookshopApi.getShipments()
      ]);
      setOrders(ordersData);
      setDemands(demandsData);
      setVendorOrders(vendorOrdersData);
      setShipments(shipmentsData);
    }
  }, []);

  const refreshBackendData = useCallback(async () => {
    try {
      await fetchAuthenticatedDatasets();
      if (getAuthToken()) {
        const me = await bookshopApi.me();
        setCurrentUser(me);
      }
    } catch (err) {
      console.error('Failed to refresh backend datasets:', err);
    }
  }, [fetchAuthenticatedDatasets]);

  // Initial bootstrap: synchronize with Spring Boot + MySQL backend
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      setIsLoadingData(true);
      try {
        let token = getAuthToken();
        if (!token) {
          const defaultRole: UserRole = currentUser?.role || 'customer';
          const auth = await bookshopApi.demoLogin(defaultRole);
          setAuthToken(auth.token);
          if (active) setCurrentUser(auth.user);
        } else {
          try {
            const me = await bookshopApi.me();
            if (active) setCurrentUser(me);
          } catch {
            // Token expired or invalid -> fallback to demo session
            const auth = await bookshopApi.demoLogin('customer');
            setAuthToken(auth.token);
            if (active) setCurrentUser(auth.user);
          }
        }
        if (active) {
          await fetchAuthenticatedDatasets();
        }
      } catch (err) {
        console.warn('Backend bootstrap error (check Spring Boot on port 8081):', err);
      } finally {
        if (active) setIsLoadingData(false);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auth operations
  const login = async (email: string, role?: UserRole, password?: string): Promise<User | null> => {
    const cleanEmail = (email || '').trim().toLowerCase();
    try {
      let auth;
      if (!password && role && DEMO_USERS[role] && (!cleanEmail || cleanEmail === DEMO_USERS[role].email.toLowerCase())) {
        auth = await bookshopApi.demoLogin(role);
      } else {
        try {
          auth = await bookshopApi.login(cleanEmail, password, role);
        } catch (loginErr) {
          // Preserve seamless onboarding if a new customer email is entered in demo mode without prior registration
          if ((!role || role === 'customer') && cleanEmail.includes('@') && (!password || password.trim().length >= 1)) {
            const extractedName = cleanEmail
              .split('@')[0]
              .replace(/[._-]/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
            auth = await bookshopApi.signup({
              name: extractedName || 'Bibliophile Patron',
              email: cleanEmail,
              password: password && password.trim().length > 0 ? password : 'Alexandria@123',
              role: 'customer'
            });
          } else {
            throw loginErr;
          }
        }
      }

      setAuthToken(auth.token);
      setCurrentUser(auth.user);
      await fetchAuthenticatedDatasets();
      showToast(
        `Welcome back, ${auth.user.name}! ${
          auth.user.role === 'customer' ? `Customer ID: ${auth.user.id}` : `Role: ${auth.user.role.toUpperCase()}`
        }`
      );
      return auth.user;
    } catch (err: any) {
      showToast(err?.message || 'Login failed. Please verify your email and password.');
      return null;
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    showToast('Logged out of session');
  };

  const signUp = async (data: {
    name: string;
    email: string;
    role?: UserRole;
    password?: string;
    phone?: string;
    address?: string;
    city?: string;
    zipCode?: string;
    bio?: string;
    favoriteGenres?: string[];
    avatar?: string;
    vendorCompany?: string;
  }): Promise<User | null> => {
    const role = data.role || 'customer';
    const cleanEmail = data.email.trim().toLowerCase();
    try {
      const auth = await bookshopApi.signup({
        name: data.name.trim(),
        email: cleanEmail,
        password: data.password && data.password.trim().length > 0 ? data.password : 'Alexandria@123',
        role,
        phone: data.phone,
        address: data.address,
        city: data.city,
        zipCode: data.zipCode,
        vendorCompany: data.vendorCompany
      });
      setAuthToken(auth.token);
      setCurrentUser(auth.user);
      await fetchAuthenticatedDatasets();
      showToast(
        `Welcome to Alexandria Kolkata, ${auth.user.name}! ID: ${auth.user.id} ${
          role === 'customer' ? '· ₹250 Welcome Credit awarded!' : ''
        }`
      );
      return auth.user;
    } catch (err: any) {
      showToast(err?.message || 'Registration failed.');
      return null;
    }
  };

  const updateUserProfile = async (updates: Partial<User>): Promise<void> => {
    if (!currentUser) return;
    try {
      if (currentUser.role === 'customer') {
        const updated = await bookshopApi.updateCustomer(currentUser.id, updates);
        setCurrentUser(updated);
        setRegisteredUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      } else {
        const updatedUser = { ...currentUser, ...updates };
        setCurrentUser(updatedUser);
        setRegisteredUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      }
      showToast('Your profile details have been saved successfully!');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update profile.');
    }
  };

  const switchRole = async (role: UserRole): Promise<void> => {
    try {
      const auth = await bookshopApi.demoLogin(role);
      setAuthToken(auth.token);
      setCurrentUser(auth.user);
      await fetchAuthenticatedDatasets();
      showToast(`Switched active portal to: ${role.toUpperCase()} (${auth.user.name})`);
    } catch (err: any) {
      showToast(err?.message || `Failed to switch portal to ${role}`);
    }
  };

  const lookupCustomer = async (idOrQuery: string): Promise<User | null> => {
    const q = idOrQuery.trim();
    if (!q) return null;
    try {
      const exact = await bookshopApi.getCustomerById(q.toUpperCase());
      return exact;
    } catch {
      try {
        const matches = await bookshopApi.searchCustomers(q);
        return matches[0] || null;
      } catch {
        return null;
      }
    }
  };

  // Inventory / Stock
  const updateBookStock = async (bookId: string, newStock: number): Promise<void> => {
    try {
      const updated = await bookshopApi.updateBookStock(bookId, Math.max(0, newStock), 'Manual stock update');
      setBooks((prev) => prev.map((b) => (b.id === bookId ? updated : b)));
    } catch (err: any) {
      showToast(err?.message || 'Failed to update stock');
    }
  };

  const updateBook = async (bookId: string, partial: Partial<Book>): Promise<void> => {
    const existing = books.find((b) => b.id === bookId);
    if (!existing) return;
    try {
      let updated: Book;
      if (Object.keys(partial).length === 1 && partial.stock !== undefined) {
        updated = await bookshopApi.updateBookStock(bookId, Math.max(0, partial.stock), 'Quick stock adjust');
      } else {
        const merged = { ...existing, ...partial };
        updated = await bookshopApi.updateBook(bookId, merged);
      }
      setBooks((prev) => prev.map((b) => (b.id === bookId ? updated : b)));
      showToast('Book record updated in catalog');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update book');
    }
  };

  const addBook = async (newBook: Omit<Book, 'id'>): Promise<Book | null> => {
    try {
      const saved = await bookshopApi.addBook(newBook);
      setBooks((prev) => [saved, ...prev]);
      showToast(`Added "${saved.title}" to store catalog`);
      return saved;
    } catch (err: any) {
      showToast(err?.message || 'Failed to add book');
      return null;
    }
  };

  const deleteBook = async (bookId: string): Promise<void> => {
    try {
      await bookshopApi.deleteBook(bookId);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      showToast('Book removed from store catalog');
    } catch (err: any) {
      showToast(err?.message || 'Only Manager/Admin can delete books or book has active order history.');
    }
  };

  // Cart operations
  const addToCart = (book: Book, quantity = 1): { added: number; totalInCart: number; capped: boolean } => {
    const liveBook = books.find((b) => b.id === book.id) || book;
    if (liveBook.stock <= 0) {
      showToast(`"${liveBook.title}" is currently out of stock. You can submit a customer demand!`);
      return { added: 0, totalInCart: 0, capped: true };
    }

    const reqQty = Math.max(1, Math.floor(quantity));
    const existing = cart.find((item) => item.book.id === liveBook.id);
    const currentQty = existing ? existing.quantity : 0;
    const nextQty = Math.min(liveBook.stock, currentQty + reqQty);
    const actualAdded = Math.max(0, nextQty - currentQty);
    const capped = currentQty + reqQty > liveBook.stock;

    if (actualAdded === 0) {
      showToast(
        `Maximum available stock (${liveBook.stock} copies) of "${liveBook.title}" is already in your bag.`
      );
      return { added: 0, totalInCart: currentQty, capped: true };
    }

    setCart((prev) => {
      const prevExisting = prev.find((item) => item.book.id === liveBook.id);
      if (prevExisting) {
        const updatedQty = Math.min(liveBook.stock, prevExisting.quantity + reqQty);
        return prev.map((item) =>
          item.book.id === liveBook.id ? { book: liveBook, quantity: updatedQty } : item
        );
      }
      return [...prev, { book: liveBook, quantity: Math.min(liveBook.stock, reqQty) }];
    });

    if (capped) {
      showToast(
        `Added ${actualAdded} copy/copies of "${liveBook.title}" to bag (max available stock: ${liveBook.stock}).`
      );
    } else {
      showToast(
        `Added ${actualAdded} copy/copies of "${liveBook.title}" to bag (${nextQty} in bag).`
      );
    }

    return { added: actualAdded, totalInCart: nextQty, capped };
  };

  const removeFromCart = (bookId: string) => {
    setCart((prev) => prev.filter((item) => item.book.id !== bookId));
  };

  const updateCartQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    const liveBook = books.find((b) => b.id === bookId);
    setCart((prev) =>
      prev.map((item) => {
        if (item.book.id === bookId) {
          const maxStock = liveBook ? liveBook.stock : item.book.stock;
          const clamped = Math.min(maxStock, quantity);
          if (quantity > maxStock) {
            showToast(`Only ${maxStock} copies of "${item.book.title}" available in stock.`);
          }
          return { book: liveBook || item.book, quantity: clamped };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Orders & Checkout backed by Spring Boot @Transactional OrderService
  const createOrder = async (orderData: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    items: { bookId: string; title: string; author: string; isbn: string; price: number; quantity: number }[];
    subtotal: number;
    creditsUsed: number;
    tax: number;
    total: number;
    creditsEarned: number;
    paymentMethod: Order['paymentMethod'];
    paymentDetails?: string;
    handledByRole: Order['handledByRole'];
  }): Promise<Order | null> => {
    try {
      if (!getAuthToken()) {
        const auth = await bookshopApi.demoLogin(currentUser?.role || 'customer');
        setAuthToken(auth.token);
        if (!currentUser) setCurrentUser(auth.user);
      }
      const created = await bookshopApi.createOrder({
        customerId: orderData.customerId,
        customerName: orderData.customerName,
        customerEmail: orderData.customerEmail,
        items: orderData.items.map((it) => ({ bookId: it.bookId, quantity: it.quantity })),
        creditsUsed: orderData.creditsUsed,
        paymentMethod: orderData.paymentMethod,
        paymentDetails: orderData.paymentDetails,
        handledByRole: orderData.handledByRole
      });

      if (orderData.handledByRole === 'Customer Self-Checkout') {
        clearCart();
      }

      await refreshBackendData();
      showToast(
        `Order ${created.id} generated! Stock updated & +₹${created.creditsEarned.toFixed(
          2
        )} membership credits earned!`
      );
      return created;
    } catch (err: any) {
      showToast(err?.message || 'Checkout failed. Please verify stock availability.');
      return null;
    }
  };

  const cancelOrder = async (orderId: string): Promise<void> => {
    try {
      await bookshopApi.cancelOrder(orderId);
      await refreshBackendData();
      showToast(`Order ${orderId} cancelled. Stock restored & payment refunded!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to cancel order.');
    }
  };

  // Customer Demand requests
  const addCustomerDemand = async (data: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    bookTitle: string;
    bookAuthor: string;
    isbn?: string;
    genre?: string;
    notes?: string;
    urgency: CustomerDemand['urgency'];
  }): Promise<CustomerDemand | null> => {
    try {
      const saved = await bookshopApi.createDemand(data);
      setDemands((prev) => [saved, ...prev]);
      showToast(
        `Demand #${saved.id} registered for "${saved.bookTitle}". Store manager & shopkeeper notified!`
      );
      return saved;
    } catch (err: any) {
      showToast(err?.message || 'Failed to submit demand request.');
      return null;
    }
  };

  const updateDemandStatus = async (
    id: string,
    status: CustomerDemand['status'],
    vendorPoNumber?: string
  ): Promise<void> => {
    try {
      const updated = await bookshopApi.updateDemandStatus(id, status, vendorPoNumber);
      setDemands((prev) => prev.map((d) => (d.id === id ? updated : d)));
      showToast(`Demand #${id} status updated to: ${status}`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to update demand status.');
    }
  };

  // Vendor Purchase Orders
  const createVendorOrder = async (
    orderData: Omit<VendorOrder, 'id' | 'orderNumber' | 'status' | 'orderDate'>
  ): Promise<VendorOrder | null> => {
    try {
      const created = await bookshopApi.createVendorOrder(orderData);
      await refreshBackendData();
      showToast(`Purchase Order ${created.orderNumber} placed with Vendor by ${created.placedByName}!`);
      return created;
    } catch (err: any) {
      showToast(err?.message || 'Failed to create purchase order.');
      return null;
    }
  };

  const confirmVendorOrder = async (
    orderId: string,
    updates?: {
      confirmedItems?: { bookId: string; quantity: number; unitWholesalePrice: number }[];
      carrier?: string;
      trackingNumber?: string;
      expectedDeliveryDate?: string;
      vendorNotes?: string;
    }
  ): Promise<void> => {
    try {
      await bookshopApi.updateVendorOrderStatus(orderId, 'Order Confirmed', {
        confirmedItems: updates?.confirmedItems,
        carrier: updates?.carrier || 'Apex Freight Express',
        trackingNumber: updates?.trackingNumber || `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`,
        expectedDeliveryDate: updates?.expectedDeliveryDate,
        vendorNotes: updates?.vendorNotes || 'Order verified and confirmed by distributor operations team.'
      });
      await refreshBackendData();
      showToast(`Order #${orderId} confirmed by Vendor with price and quantity verified!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to confirm vendor order.');
    }
  };

  const updateVendorOrderStatus = async (
    orderId: string,
    status: VendorOrderStatus,
    details?: { carrier?: string; trackingNumber?: string; vendorNotes?: string; expectedDeliveryDate?: string }
  ): Promise<void> => {
    try {
      await bookshopApi.updateVendorOrderStatus(orderId, status, details);
      await refreshBackendData();
      showToast(`Order #${orderId} status updated to: ${status}`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to update vendor order status.');
    }
  };

  const fulfillDemandWithVendorOrder = async (
    demandId: string,
    bookTitle: string,
    bookAuthor: string,
    quantity: number,
    unitPrice: number,
    notes?: string
  ): Promise<VendorOrder | null> => {
    const demand = demands.find((d) => d.id === demandId);
    const titleLower = bookTitle.trim().toLowerCase();
    const matchingBook =
      (demand?.isbn &&
        books.find((b) => b.isbn.trim().toLowerCase() === demand.isbn!.trim().toLowerCase())) ||
      books.find(
        (b) =>
          b.title.trim().toLowerCase() === titleLower ||
          b.title.trim().toLowerCase().includes(titleLower) ||
          titleLower.includes(b.title.trim().toLowerCase())
      );
    try {
      const created = await bookshopApi.createVendorOrder({
        placedByRole: 'Manager',
        placedByName: 'Auto-Procurement (Customer Demand)',
        placedById: 'SYS-AUTO',
        vendorId: currentUser?.id || 'VND-501',
        vendorCompany: currentUser?.vendorCompany || 'Apex Literary & University Distributors',
        items: [
          {
            bookId: matchingBook?.id || 'book-custom',
            title: matchingBook?.title || bookTitle,
            author: matchingBook?.author || bookAuthor,
            isbn: matchingBook?.isbn || demand?.isbn || '978-0000000000',
            quantity,
            unitWholesalePrice: unitPrice,
            totalPrice: Number((quantity * unitPrice).toFixed(2))
          }
        ],
        totalQuantity: quantity,
        totalAmount: Number((quantity * unitPrice).toFixed(2)),
        priority: 'Urgent Priority',
        notes: notes || `Direct vendor fulfillment responding to Demand #${demandId}`,
        linkedDemandId: demandId
      });
      await bookshopApi.updateVendorOrderStatus(created.id, 'Order Confirmed', {
        carrier: 'Apex Freight Express',
        trackingNumber: `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`,
        vendorNotes: 'Confirmed order; priority packaging prepared.'
      });
      await refreshBackendData();
      showToast(`Confirmed demand order for ${quantity} copies of "${bookTitle}" at ₹${unitPrice.toFixed(2)}/unit!`);
      return created;
    } catch (err: any) {
      showToast(err?.message || 'Failed to fulfill customer demand.');
      return null;
    }
  };

  // Supply Shipments
  const createShipment = async (
    data: Omit<SupplyShipment, 'id' | 'createdAt'>
  ): Promise<SupplyShipment | null> => {
    try {
      const created = await bookshopApi.createShipment(data);
      setShipments((prev) => [created, ...prev]);
      showToast(`Supply Shipment #${created.id} dispatched by vendor!`);
      return created;
    } catch (err: any) {
      showToast(err?.message || 'Failed to create supply shipment.');
      return null;
    }
  };

  const acceptShipmentIntoInventory = async (shipmentId: string): Promise<void> => {
    try {
      await bookshopApi.acceptShipment(shipmentId);
      await refreshBackendData();
      showToast(
        `Shipment #${shipmentId} accepted! Stock counts increased in real-time and customer demands updated.`
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to accept shipment into inventory.');
    }
  };

  const acceptVendorOrderIntoInventory = async (orderId: string): Promise<void> => {
    try {
      await bookshopApi.acceptVendorOrder(orderId);
      await refreshBackendData();
      showToast(
        `Purchase Order #${orderId} accepted into stock! Store catalog inventory updated immediately.`
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to accept purchase order into inventory.');
    }
  };

  const acceptAllPendingShipments = async (): Promise<void> => {
    try {
      const result = await bookshopApi.acceptAllShipments();
      await refreshBackendData();
      if (result.acceptedCount > 0) {
        showToast(
          `Accepted ${result.acceptedCount} pending delivery shipment(s)! Catalog stock updated immediately.`
        );
      } else {
        showToast('No pending deliveries awaiting stock intake.');
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to accept pending shipments.');
    }
  };

  // Reviews
  const addReview = async (data: Omit<Review, 'id' | 'createdAt'>): Promise<void> => {
    try {
      const created = await bookshopApi.createReview(data);
      setReviews((prev) => [created, ...prev]);
      showToast('Your review has been submitted to the community reader board!');
    } catch (err: any) {
      showToast(err?.message || 'Failed to submit review.');
    }
  };

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        registeredUsers,
        isLoadingData,
        refreshBackendData,
        login,
        logout,
        signUp,
        updateUserProfile,
        switchRole,
        lookupCustomer,
        books,
        updateBookStock,
        updateBook,
        addBook,
        deleteBook,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
        orders,
        createOrder,
        cancelOrder,
        demands,
        addCustomerDemand,
        updateDemandStatus,
        vendorOrders,
        createVendorOrder,
        confirmVendorOrder,
        updateVendorOrderStatus,
        fulfillDemandWithVendorOrder,
        shipments,
        createShipment,
        acceptShipmentIntoInventory,
        acceptVendorOrderIntoInventory,
        acceptAllPendingShipments,
        reviews,
        addReview,
        toastMessage,
        showToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
