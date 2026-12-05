import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

type UserRole = 'customer' | 'shopkeeper' | 'vendor' | 'manager';

interface UserRecord {
  id: string;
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
  readingGoal?: number;
  membershipCredits: number;
  vendorCompany?: string;
  staffTitle?: string;
  joinedDate: string;
  passwordHash: string;
  active: boolean;
}

interface BookRecord {
  id: string;
  title: string;
  author: string;
  isbn: string;
  price: number;
  originalPrice?: number;
  genre: string;
  cover: string;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  synopsis: string;
  sampleExcerpt: string;
  publisher: string;
  format: string;
  featured?: boolean;
  bestseller?: boolean;
  newRelease?: boolean;
  shelfLocation: string;
  supplierCost: number;
  lowStock?: boolean;
}

interface OrderItemRecord {
  bookId: string;
  title: string;
  author: string;
  isbn: string;
  price: number;
  quantity: number;
}

interface OrderRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItemRecord[];
  subtotal: number;
  creditsUsed: number;
  tax: number;
  total: number;
  creditsEarned: number;
  paymentMethod: string;
  paymentDetails?: string;
  paymentStatus: string;
  transactionReference: string;
  status: string;
  createdAt: string;
  handledByRole: string;
  invoiceNumber: string;
}

interface DemandRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  bookTitle: string;
  bookAuthor: string;
  isbn?: string;
  genre?: string;
  notes?: string;
  urgency: string;
  status: string;
  createdAt: string;
  vendorPoNumber?: string;
}

interface ShipmentItemRecord {
  bookId: string;
  bookTitle: string;
  isbn: string;
  quantity: number;
  unitWholesaleCost: number;
}

interface ShipmentRecord {
  id: string;
  vendorId: string;
  vendorCompany: string;
  items: ShipmentItemRecord[];
  totalWholesaleValue: number;
  status: string;
  trackingNumber: string;
  carrier?: string;
  dispatchDate: string;
  estimatedDeliveryDate?: string;
  receivedDate?: string;
  notes?: string;
  purchaseOrderId?: string;
}

interface VendorOrderItemRecord {
  bookId: string;
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  unitWholesalePrice: number;
  totalPrice: number;
}

interface VendorOrderRecord {
  id: string;
  orderNumber: string;
  placedByRole: string;
  placedByName: string;
  placedById: string;
  vendorId: string;
  vendorCompany: string;
  items: VendorOrderItemRecord[];
  totalQuantity: number;
  totalAmount: number;
  status: string;
  priority: string;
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

interface ReviewRecord {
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

interface InventoryTxRecord {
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

interface StoreState {
  users: UserRecord[];
  books: BookRecord[];
  orders: OrderRecord[];
  demands: DemandRecord[];
  shipments: ShipmentRecord[];
  vendorOrders: VendorOrderRecord[];
  reviews: ReviewRecord[];
  transactions: InventoryTxRecord[];
  nextTxId: number;
}

interface AuthPrincipal {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authorityRole: string;
}

interface AuthenticatedRequest extends Request {
  principal?: AuthPrincipal;
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  'AlexandriaLiteraryGuildSuperSecretKeyForJWTSigning2026CollegeStreetKolkata!';
const STORE_FILE = path.resolve('/tmp', 'alexandria-store.json');

function hashPassword(pwd: string): string {
  return crypto.createHash('sha256').update(`alexandria:${pwd}`).digest('hex');
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function toAuthorityRole(role: UserRole): string {
  switch (role) {
    case 'manager':
      return 'ROLE_ADMIN';
    case 'shopkeeper':
      return 'ROLE_CASHIER';
    case 'vendor':
      return 'ROLE_VENDOR';
    default:
      return 'ROLE_CUSTOMER';
  }
}

function formatDateTimeLabel(d = new Date()): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} · ${hh}:${min}`;
}

function formatDateIso(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function signToken(principal: AuthPrincipal): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: principal.id,
      name: principal.name,
      email: principal.email,
      role: principal.role,
      authorityRole: principal.authorityRole,
      exp: Date.now() + 86400000
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function verifyToken(token: string): AuthPrincipal | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
    if (sig !== expected) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub: string;
      name: string;
      email: string;
      role: UserRole;
      authorityRole: string;
      exp: number;
    };
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      authorityRole: decoded.authorityRole
    };
  } catch {
    return null;
  }
}

function createInitialState(): StoreState {
  const defaultPwdHash = hashPassword('Alexandria@123');
  return {
    users: [
      {
        id: 'CUST-8421',
        name: 'Elena Vance',
        email: 'elena.vance@reader.org',
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        phone: '+91 98301 23456',
        address: '14/1A College Street, Boi Para',
        city: 'Kolkata',
        zipCode: '700073',
        membershipCredits: 450.0,
        joinedDate: 'Joined Oct 2024',
        passwordHash: defaultPwdHash,
        active: true
      },
      {
        id: 'CUST-7719',
        name: 'Marcus Thornton',
        email: 'm.thornton@univ.edu',
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
        phone: '+91 98300 44120',
        address: '22 Park Street',
        city: 'Kolkata',
        zipCode: '700016',
        membershipCredits: 125.0,
        joinedDate: 'Joined Nov 2024',
        passwordHash: defaultPwdHash,
        active: true
      },
      {
        id: 'CUST-3910',
        name: 'Dr. Aaron Patel',
        email: 'aaron.patel@biolab.org',
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
        phone: '+91 98312 88440',
        address: '8 Ballygunge Circular Rd',
        city: 'Kolkata',
        zipCode: '700019',
        membershipCredits: 250.0,
        joinedDate: 'Joined Jan 2025',
        passwordHash: defaultPwdHash,
        active: true
      },
      {
        id: 'STF-102',
        name: 'Arthur Pendelton',
        email: 'arthur.p@alexandriabooks.com',
        role: 'shopkeeper',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
        phone: '+91 (33) 2241-2665',
        membershipCredits: 0,
        staffTitle: 'Lead Cashier & Inventory Registrar',
        joinedDate: 'Staff since 2022',
        passwordHash: defaultPwdHash,
        active: true
      },
      {
        id: 'VND-501',
        name: 'Marcus Sterling',
        email: 'm.sterling@apexpublishers.com',
        role: 'vendor',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
        phone: '+91 98310 98765',
        membershipCredits: 0,
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        joinedDate: 'Verified Supplier',
        passwordHash: defaultPwdHash,
        active: true
      },
      {
        id: 'MGR-001',
        name: 'Clara Oswald',
        email: 'clara.oswald@alexandriabooks.com',
        role: 'manager',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
        phone: '+91 (33) 2241-2668',
        membershipCredits: 0,
        staffTitle: 'General Operations & Procurement Director',
        joinedDate: 'Director since 2020',
        passwordHash: defaultPwdHash,
        active: true
      }
    ],
    books: [
      {
        id: 'book-1',
        title: 'The Shadow of the Wind',
        author: 'Carlos Ruiz Zafón',
        isbn: '978-0143034902',
        price: 699.0,
        originalPrice: 850.0,
        genre: 'Fiction',
        cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
        rating: 4.9,
        reviewCount: 142,
        stock: 9,
        description:
          'A labyrinthine tale set in postwar Barcelona about a forgotten library of rare books and a cursed author.',
        synopsis:
          'Barcelona, 1945: A city slowly heals in the aftermath of the Spanish Civil War. Daniel, an antiquarian book dealer’s son who mourns the loss of his mother, finds solace in a mysterious book entitled The Shadow of the Wind, by one Julián Carax.',
        sampleExcerpt:
          '“Every book, every volume you see here, has a soul. The soul of the person who wrote it and of those who read it and lived and dreamed with it. Every time a book changes hands, every time someone runs his eyes down its pages, its spirit grows and strengthens.”',
        publisher: 'Penguin Classics',
        format: 'Hardcover',
        featured: true,
        bestseller: true,
        shelfLocation: 'Aisle 2 · Shelf A',
        supplierCost: 380.0
      },
      {
        id: 'book-2',
        title: 'Meditations: The Emperor’s Handbook',
        author: 'Marcus Aurelius',
        isbn: '978-0812968255',
        price: 499.0,
        originalPrice: 599.0,
        genre: 'Philosophy',
        cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
        rating: 4.8,
        reviewCount: 98,
        stock: 14,
        description:
          'Timeless Stoic reflections on duty, inner fortitude, resilience, and cultivating stillness in chaotic times.',
        synopsis:
          'Written in Greek without any intention of publication, the personal reflections of Marcus Aurelius offer a fascinating mind in dialogue with itself about wisdom and virtuous conduct.',
        sampleExcerpt:
          '“When you arise in the morning think of what a privilege it is to be alive: to think, to enjoy, to love... You have power over your mind - not outside events. Realize this, and you will find strength.”',
        publisher: 'Modern Library',
        format: 'Hardcover',
        featured: true,
        shelfLocation: 'Aisle 4 · Shelf C',
        supplierCost: 270.0
      },
      {
        id: 'book-3',
        title: 'Klara and the Sun',
        author: 'Kazuo Ishiguro',
        isbn: '978-0593318171',
        price: 550.0,
        originalPrice: 650.0,
        genre: 'Fiction',
        cover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80',
        rating: 4.7,
        reviewCount: 67,
        stock: 2,
        description:
          'Nobel laureate Kazuo Ishiguro’s luminous story of an Artificial Friend who observes human longing and sacrifice.',
        synopsis:
          'Klara is an Artificial Friend with outstanding observational qualities, who, from her place in the store, watches carefully the behavior of those who come in to browse and of those who pass on the street outside.',
        sampleExcerpt:
          '“Do you believe in the human heart? I don’t mean simply the organ, obviously. But do you think there is something that makes each of us special and individual?”',
        publisher: 'Knopf Doubleday',
        format: 'Hardcover',
        bestseller: true,
        shelfLocation: 'Aisle 2 · Shelf B',
        supplierCost: 310.0
      },
      {
        id: 'book-4',
        title: 'Cosmos: A Personal Voyage',
        author: 'Carl Sagan',
        isbn: '978-0345539434',
        price: 899.0,
        originalPrice: 1050.0,
        genre: 'Science & Tech',
        cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
        rating: 5.0,
        reviewCount: 210,
        stock: 0,
        description:
          'The monumental journey exploring science, civilization, human exploration, and our cosmic perspective.',
        synopsis:
          'Cosmos retraces the fourteen billion years of cosmic evolution that transformed matter into consciousness, exploring such topics as the origin of life, the brain, Egyptian hieroglyphics, and extraterrestrial intelligence.',
        sampleExcerpt:
          '“The cosmos is within us. We are made of star-stuff. We are a way for the cosmos to know itself.”',
        publisher: 'Ballantine Books',
        format: 'Collector Edition',
        featured: true,
        shelfLocation: 'Aisle 5 · Shelf E',
        supplierCost: 520.0
      },
      {
        id: 'book-5',
        title: 'The Map of Knowledge: How Classical Ideas Were Lost and Found',
        author: 'Violet Moller',
        isbn: '978-1101974063',
        price: 599.0,
        originalPrice: 750.0,
        genre: 'History & Biography',
        cover: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80',
        rating: 4.6,
        reviewCount: 44,
        stock: 6,
        description:
          'A vibrant narrative journey tracking Euclid, Galen, and Ptolemy across Alexandria, Baghdad, and Venice.',
        synopsis:
          'A dazzling history of the preservation of classical science and mathematics across the Arab world and Christian Europe during the Middle Ages.',
        sampleExcerpt:
          '“Manuscripts survived floods, fires, wars, and indifference through the painstaking labors of scholars in Alexandria, Baghdad, and Córdoba.”',
        publisher: 'Anchor Books',
        format: 'Paperback',
        newRelease: true,
        shelfLocation: 'Aisle 3 · Shelf A',
        supplierCost: 340.0
      },
      {
        id: 'book-6',
        title: 'Selected Poems of Rilke: The Book of Hours',
        author: 'Rainer Maria Rilke',
        isbn: '978-1594481567',
        price: 450.0,
        originalPrice: 550.0,
        genre: 'Poetry & Art',
        cover: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
        rating: 4.9,
        reviewCount: 89,
        stock: 11,
        description: 'Incandescent verse of solitude, spiritual seeking, transformation, and quiet ecstasy.',
        synopsis:
          'Rilke’s early masterpiece in an evocative translation capturing the depth of his meditative mysticism.',
        sampleExcerpt: '“Let everything happen to you: beauty and terror. Just keep going. No feeling is final.”',
        publisher: 'Riverhead Books',
        format: 'Paperback',
        shelfLocation: 'Aisle 1 · Shelf D',
        supplierCost: 250.0
      },
      {
        id: 'book-7',
        title: 'Gödel, Escher, Bach: An Eternal Golden Braid',
        author: 'Douglas Hofstadter',
        isbn: '978-0465026562',
        price: 999.0,
        originalPrice: 1200.0,
        genre: 'Science & Tech',
        cover: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80',
        rating: 4.9,
        reviewCount: 178,
        stock: 0,
        description: 'Pulitzer Prize-winning exploration of minds, machines, self-reference, fugues, and strange loops.',
        synopsis:
          'A brilliant polymathic masterpiece demonstrating how cognitive patterns and animate intelligence emerge from inanimate formal systems.',
        sampleExcerpt:
          '“Meaning lies in the relations between symbols, not within the individual marks themselves.”',
        publisher: 'Basic Books',
        format: 'Collector Edition',
        featured: true,
        shelfLocation: 'Aisle 5 · Shelf B',
        supplierCost: 580.0
      },
      {
        id: 'book-8',
        title: 'The Iliad & The Odyssey (Deluxe Leather Edition)',
        author: 'Homer',
        isbn: '978-0140449136',
        price: 1499.0,
        originalPrice: 1800.0,
        genre: 'Classics',
        cover: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
        rating: 4.8,
        reviewCount: 95,
        stock: 5,
        description:
          'The twin cornerstones of Western epic poetry presented with gilded edges and historical cartography.',
        synopsis:
          'Robert Fagles’s celebrated translation of the wrath of Achilles and Odysseus’ ten-year voyage back to Ithaca.',
        sampleExcerpt:
          '“Sing in me, Muse, and through me tell the story of that man skilled in all ways of contending...”',
        publisher: 'Penguin Classics Deluxe',
        format: 'Hardcover',
        bestseller: true,
        shelfLocation: 'Aisle 1 · Shelf A',
        supplierCost: 890.0
      }
    ],
    orders: [
      {
        id: 'ORD-9104',
        customerId: 'CUST-8421',
        customerName: 'Elena Vance',
        customerEmail: 'elena.vance@reader.org',
        items: [
          {
            bookId: 'book-1',
            title: 'The Shadow of the Wind',
            author: 'Carlos Ruiz Zafón',
            isbn: '978-0143034902',
            price: 699.0,
            quantity: 1
          },
          {
            bookId: 'book-2',
            title: 'Meditations: The Emperor’s Handbook',
            author: 'Marcus Aurelius',
            isbn: '978-0812968255',
            price: 499.0,
            quantity: 1
          }
        ],
        subtotal: 1198.0,
        creditsUsed: 100.0,
        tax: 60.0,
        total: 1158.0,
        creditsEarned: 59.9,
        paymentMethod: 'UPI/Digital Wallet',
        paymentDetails: 'UPI ID: elena.v@okhdfcbank',
        paymentStatus: 'Paid',
        transactionReference: 'TXN-UPI-9104',
        status: 'Completed',
        createdAt: '2026-09-21 · 14:32',
        handledByRole: 'Customer Self-Checkout',
        invoiceNumber: 'INV-2026-9104'
      },
      {
        id: 'ORD-8872',
        customerId: 'CUST-7719',
        customerName: 'Marcus Thornton',
        customerEmail: 'm.thornton@univ.edu',
        items: [
          {
            bookId: 'book-6',
            title: 'Selected Poems of Rilke: The Book of Hours',
            author: 'Rainer Maria Rilke',
            isbn: '978-1594481567',
            price: 450.0,
            quantity: 2
          }
        ],
        subtotal: 900.0,
        creditsUsed: 0,
        tax: 45.0,
        total: 945.0,
        creditsEarned: 45.0,
        paymentMethod: 'Card',
        paymentDetails: 'RuPay card ending in 8812',
        paymentStatus: 'Paid',
        transactionReference: 'TXN-CRD-8872',
        status: 'Completed',
        createdAt: '2026-09-20 · 11:15',
        handledByRole: 'Shopkeeper POS Terminal',
        invoiceNumber: 'INV-2026-8872'
      }
    ],
    demands: [
      {
        id: 'DMD-301',
        customerId: 'CUST-8421',
        customerName: 'Elena Vance',
        customerEmail: 'elena.vance@reader.org',
        customerPhone: '+91 98301 23456',
        bookTitle: 'Cosmos: A Personal Voyage',
        bookAuthor: 'Carl Sagan',
        isbn: '978-0345539434',
        genre: 'Science & Tech',
        notes: 'Looking for the collector hardcover edition for anniversary gift.',
        urgency: 'Urgent Priority',
        status: 'Order Placed with Vendor',
        createdAt: '2026-09-21',
        vendorPoNumber: 'PO-APEX-881'
      },
      {
        id: 'DMD-302',
        customerId: 'CUST-3910',
        customerName: 'Dr. Aaron Patel',
        customerEmail: 'aaron.patel@biolab.org',
        customerPhone: '+91 98312 88440',
        bookTitle: 'Gödel, Escher, Bach: An Eternal Golden Braid',
        bookAuthor: 'Douglas Hofstadter',
        isbn: '978-0465026562',
        genre: 'Science & Tech',
        notes: 'Need 2 copies for seminar syllabus reference.',
        urgency: 'Standard',
        status: 'Pending Review',
        createdAt: '2026-09-22'
      }
    ],
    shipments: [
      {
        id: 'SHP-772',
        vendorId: 'VND-501',
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        items: [
          {
            bookId: 'book-4',
            bookTitle: 'Cosmos: A Personal Voyage',
            isbn: '978-0345539434',
            quantity: 15,
            unitWholesaleCost: 520.0
          },
          {
            bookId: 'book-3',
            bookTitle: 'Klara and the Sun',
            isbn: '978-0593318171',
            quantity: 10,
            unitWholesaleCost: 310.0
          }
        ],
        totalWholesaleValue: 10900.0,
        status: 'Arrived at Store',
        trackingNumber: 'TRK-APEX-992140',
        dispatchDate: '2026-09-22',
        notes: 'Priority batch answering customer backorders for Sagan and Ishiguro.'
      },
      {
        id: 'SHP-770',
        vendorId: 'VND-501',
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        items: [
          {
            bookId: 'book-1',
            bookTitle: 'The Shadow of the Wind',
            isbn: '978-0143034902',
            quantity: 20,
            unitWholesaleCost: 380.0
          }
        ],
        totalWholesaleValue: 7600.0,
        status: 'Accepted into Stock',
        trackingNumber: 'TRK-APEX-980112',
        dispatchDate: '2026-09-18',
        receivedDate: '2026-09-19',
        notes: 'Standard replenishment batch for Kolkata stores.'
      }
    ],
    vendorOrders: [
      {
        id: 'PO-2026-904',
        orderNumber: 'PO-2026-904',
        placedByRole: 'Manager',
        placedByName: 'Clara Oswald',
        placedById: 'MGR-001',
        vendorId: 'VND-501',
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        items: [
          {
            bookId: 'book-3',
            title: 'Klara and the Sun',
            author: 'Kazuo Ishiguro',
            isbn: '978-0593318171',
            quantity: 15,
            unitWholesalePrice: 310.0,
            totalPrice: 4650.0
          },
          {
            bookId: 'book-7',
            title: 'Gödel, Escher, Bach: An Eternal Golden Braid',
            author: 'Douglas Hofstadter',
            isbn: '978-0465026562',
            quantity: 5,
            unitWholesalePrice: 580.0,
            totalPrice: 2900.0
          }
        ],
        totalQuantity: 20,
        totalAmount: 7550.0,
        status: 'Pending Confirmation',
        priority: 'Urgent Priority',
        orderDate: '2026-09-23',
        expectedDeliveryDate: '2026-09-26',
        notes: 'Klara stock has dropped to critical 2 units; Hofstadter copies requested for academic seminar demand.',
        linkedDemandId: 'DMD-302'
      },
      {
        id: 'PO-2026-881',
        orderNumber: 'PO-2026-881',
        placedByRole: 'Shopkeeper',
        placedByName: 'Arthur Pendelton',
        placedById: 'STF-102',
        vendorId: 'VND-501',
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        items: [
          {
            bookId: 'book-4',
            title: 'Cosmos: A Personal Voyage',
            author: 'Carl Sagan',
            isbn: '978-0345539434',
            quantity: 15,
            unitWholesalePrice: 520.0,
            totalPrice: 7800.0
          }
        ],
        totalQuantity: 15,
        totalAmount: 7800.0,
        status: 'In Transit',
        priority: 'Urgent Priority',
        orderDate: '2026-09-21',
        confirmedDate: '2026-09-21',
        dispatchDate: '2026-09-22',
        expectedDeliveryDate: '2026-09-24',
        carrier: 'Apex Freight Express',
        trackingNumber: 'TRK-APEX-992140',
        notes: 'Fulfills customer Elena Vance backlog demand DMD-301 and restocks Science aisle.',
        vendorNotes: 'Verified hardcover print run dispatched via expedited transit route.',
        linkedDemandId: 'DMD-301'
      },
      {
        id: 'PO-2026-815',
        orderNumber: 'PO-2026-815',
        placedByRole: 'Manager',
        placedByName: 'Clara Oswald',
        placedById: 'MGR-001',
        vendorId: 'VND-501',
        vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
        items: [
          {
            bookId: 'book-1',
            title: 'The Shadow of the Wind',
            author: 'Carlos Ruiz Zafón',
            isbn: '978-0143034902',
            quantity: 20,
            unitWholesalePrice: 380.0,
            totalPrice: 7600.0
          }
        ],
        totalQuantity: 20,
        totalAmount: 7600.0,
        status: 'Accepted into Stock',
        priority: 'Standard',
        orderDate: '2026-09-17',
        confirmedDate: '2026-09-17',
        dispatchDate: '2026-09-18',
        deliveredDate: '2026-09-19',
        carrier: 'Blue Dart Logistics Express',
        trackingNumber: 'TRK-APEX-980112',
        notes: 'Standard replenishment for fiction bestsellers in Kolkata.',
        vendorNotes: 'Order fulfilled in full without backorders.'
      }
    ],
    reviews: [
      {
        id: 'rev-1',
        bookId: 'book-1',
        bookTitle: 'The Shadow of the Wind',
        customerId: 'CUST-8421',
        customerName: 'Elena Vance',
        rating: 5,
        comment:
          'The atmosphere of this College Street bookstore and the edition quality is unmatched. Received my 5% membership credits immediately upon purchase!',
        createdAt: '2 days ago',
        verifiedPurchase: true
      },
      {
        id: 'rev-2',
        bookId: 'book-2',
        bookTitle: 'Meditations: The Emperor’s Handbook',
        customerId: 'CUST-6102',
        customerName: 'Julian Meyer',
        rating: 5,
        comment:
          'Flawless translation and sturdy binding. The shopkeeper Arthur was kind enough to help me locate it in Aisle 4.',
        createdAt: '4 days ago',
        verifiedPurchase: true
      },
      {
        id: 'rev-3',
        customerId: 'CUST-8421',
        customerName: 'Elena Vance',
        rating: 5,
        comment:
          'When Carl Sagan’s Cosmos was out of stock, I placed a customer demand and was amazed to see it routed to their College Street distributor the same afternoon!',
        createdAt: 'Yesterday',
        verifiedPurchase: true
      }
    ],
    transactions: [
      {
        id: 1,
        bookId: 'book-1',
        bookTitle: 'The Shadow of the Wind',
        transactionType: 'RESTOCK',
        quantityDelta: 20,
        previousStock: 0,
        newStock: 20,
        referenceId: 'SHP-770',
        notes: 'Accepted initial supplier consignment SHP-770',
        performedBy: 'Arthur Pendelton',
        createdAt: '2026-09-19 · 10:30'
      },
      {
        id: 2,
        bookId: 'book-6',
        bookTitle: 'Selected Poems of Rilke: The Book of Hours',
        transactionType: 'SALE',
        quantityDelta: -2,
        previousStock: 13,
        newStock: 11,
        referenceId: 'ORD-8872',
        notes: 'Sold via Shopkeeper POS Terminal',
        performedBy: 'Arthur Pendelton',
        createdAt: '2026-09-20 · 11:15'
      }
    ],
    nextTxId: 3
  };
}

function loadStore(): StoreState {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.books) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[apiRouter] Failed to load persisted store, seeding fresh state:', err);
  }
  const seeded = createInitialState();
  saveStore(seeded);
  return seeded;
}

function saveStore(state: StoreState): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.warn('[apiRouter] Persist warning:', err);
  }
}

function sanitizeUser(u: UserRecord) {
  const { passwordHash: _ignored, active: _active, ...safe } = u;
  return safe;
}

function decorateBook(b: BookRecord): BookRecord {
  return {
    ...b,
    lowStock: b.stock > 0 && b.stock <= 5
  };
}

function normalizeRole(role?: string): UserRole {
  const r = (role || 'customer').trim().toLowerCase();
  if (r === 'manager' || r === 'admin') return 'manager';
  if (r === 'shopkeeper' || r === 'cashier') return 'shopkeeper';
  if (r === 'vendor') return 'vendor';
  return 'customer';
}

export function createApiRouter() {
  const router = express.Router();
  const state = loadStore();

  router.use(express.json({ limit: '2mb' }));

  const recordTx = (
    book: BookRecord,
    transactionType: string,
    quantityDelta: number,
    previousStock: number,
    newStock: number,
    referenceId: string,
    notes: string,
    performedBy: string
  ) => {
    state.transactions.unshift({
      id: state.nextTxId++,
      bookId: book.id,
      bookTitle: book.title,
      transactionType,
      quantityDelta,
      previousStock,
      newStock,
      referenceId,
      notes,
      performedBy,
      createdAt: formatDateTimeLabel()
    });
  };

  // Extract optional JWT principal
  router.use((req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const principal = verifyToken(token);
      if (principal) {
        req.principal = principal;
      }
    }
    next();
  });

  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.principal) {
      res.status(401).json({ status: 401, message: 'Authentication required' });
      return;
    }
    next();
  };

  const requireRoles = (...allowed: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.principal) {
        res.status(401).json({ status: 401, message: 'Authentication required' });
        return;
      }
      if (!allowed.includes(req.principal.authorityRole)) {
        res.status(403).json({ status: 403, message: 'Access denied for role ' + req.principal.role });
        return;
      }
      next();
    };
  };

  // ==================== Health ====================
  router.get('/health', (_req, res) => {
    res.json({
      status: 'UP',
      service: 'Alexandria Bookshop Automation Backend',
      timestamp: new Date().toISOString()
    });
  });

  // ==================== Auth ====================
  router.post('/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = state.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.status(401).json({ status: 401, message: `No registered account found for email: ${email}` });
      return;
    }
    if (password && user.passwordHash !== hashPassword(password)) {
      res.status(401).json({ status: 401, message: `Invalid password for ${email}` });
      return;
    }
    const principal: AuthPrincipal = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      authorityRole: toAuthorityRole(user.role)
    };
    res.json({ token: signToken(principal), tokenType: 'Bearer', user: sanitizeUser(user) });
  });

  router.post('/auth/signup', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim();
    const password = String(req.body?.password || 'Alexandria@123');
    if (!email || !name) {
      res.status(400).json({ status: 400, message: 'Name and email are required' });
      return;
    }
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(400).json({ status: 400, message: `An account with email '${email}' already exists` });
      return;
    }

    const role = normalizeRole(req.body?.role);
    const prefix =
      role === 'manager'
        ? 'MGR-'
        : role === 'shopkeeper'
          ? 'STF-'
          : role === 'vendor'
            ? 'VND-'
            : 'CUST-';
    let id = `${prefix}${1000 + Math.floor(Math.random() * 9000)}`;
    while (state.users.some((u) => u.id === id)) {
      id = `${prefix}${1000 + Math.floor(Math.random() * 9000)}`;
    }

    const newUser: UserRecord = {
      id,
      name,
      email,
      role,
      avatar:
        role === 'customer'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
          : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      phone: req.body?.phone,
      address: req.body?.address,
      city: req.body?.city,
      zipCode: req.body?.zipCode,
      membershipCredits: role === 'customer' ? 250.0 : 0,
      vendorCompany:
        role === 'vendor'
          ? req.body?.vendorCompany || 'Independent Literary Distributor'
          : undefined,
      staffTitle:
        role === 'manager'
          ? 'Store Operations Manager'
          : role === 'shopkeeper'
            ? 'Cashier & Inventory Associate'
            : undefined,
      joinedDate:
        role === 'customer'
          ? `Joined ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
          : `Staff since ${new Date().getFullYear()}`,
      passwordHash: hashPassword(password),
      active: true
    };

    state.users.push(newUser);
    saveStore(state);

    const principal: AuthPrincipal = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      authorityRole: toAuthorityRole(newUser.role)
    };
    res.status(201).json({ token: signToken(principal), tokenType: 'Bearer', user: sanitizeUser(newUser) });
  });

  router.post('/auth/demo-login', (req, res) => {
    const role = normalizeRole(req.body?.role);
    const defaultId =
      role === 'customer'
        ? 'CUST-8421'
        : role === 'shopkeeper'
          ? 'STF-102'
          : role === 'vendor'
            ? 'VND-501'
            : 'MGR-001';
    const user =
      state.users.find((u) => u.id === defaultId) || state.users.find((u) => u.role === role);
    if (!user) {
      res.status(404).json({ status: 404, message: `Demo account missing for role: ${role}` });
      return;
    }
    const principal: AuthPrincipal = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      authorityRole: toAuthorityRole(user.role)
    };
    res.json({ token: signToken(principal), tokenType: 'Bearer', user: sanitizeUser(user) });
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = state.users.find((u) => u.id === req.principal!.id);
    if (!user) {
      res.status(404).json({ status: 404, message: 'User not found' });
      return;
    }
    res.json(sanitizeUser(user));
  });

  router.get('/auth/accounts', (_req, res) => {
    res.json(state.users.map(sanitizeUser));
  });

  // ==================== Books ====================
  router.get('/books', (_req, res) => {
    res.json(state.books.map(decorateBook));
  });

  router.get('/books/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim().toLowerCase();
    const inStockOnly = String(req.query.inStockOnly || '').toLowerCase() === 'true';

    const results = state.books.filter((b) => {
      if (inStockOnly && b.stock <= 0) return false;
      if (category && category !== 'all' && b.genre.toLowerCase() !== category) return false;
      if (q) {
        return (
          b.id.toLowerCase().includes(q) ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q) ||
          b.genre.toLowerCase().includes(q)
        );
      }
      return true;
    });
    res.json(results.map(decorateBook));
  });

  router.get('/books/:id', (req, res) => {
    const book = state.books.find((b) => b.id === req.params.id);
    if (!book) {
      res.status(404).json({ status: 404, message: `Book not found: ${req.params.id}` });
      return;
    }
    res.json(decorateBook(book));
  });

  router.get('/books/:id/availability', (req, res) => {
    const book = state.books.find((b) => b.id === req.params.id);
    if (!book) {
      res.status(404).json({ status: 404, message: `Book not found: ${req.params.id}` });
      return;
    }
    const qty = req.query.quantity ? Number(req.query.quantity) : 1;
    res.json({
      bookId: book.id,
      title: book.title,
      available: book.stock >= qty,
      stock: book.stock,
      requestedQuantity: qty
    });
  });

  router.post(
    '/books',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req: AuthenticatedRequest, res) => {
      const b = req.body || {};
      const title = String(b.title || '').trim();
      const author = String(b.author || '').trim();
      const isbn = String(b.isbn || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`).trim();

      if (!title || !author) {
        res.status(400).json({ status: 400, message: 'Book title and author are required.' });
        return;
      }

      if (state.books.some((existing) => existing.isbn.trim().toLowerCase() === isbn.toLowerCase())) {
        res.status(400).json({ status: 400, message: `A book with ISBN '${isbn}' already exists in catalog.` });
        return;
      }

      const id = `book-${Date.now().toString(36)}`;
      const parsedStock = Number(b.stock ?? 0);
      const stock = Number.isFinite(parsedStock) ? Math.max(0, Math.floor(parsedStock)) : 0;
      const created: BookRecord = {
        id,
        title,
        author,
        isbn,
        price: round2(Math.max(0, Number(b.price ?? 0) || 0)),
        originalPrice: b.originalPrice !== undefined ? round2(Number(b.originalPrice)) : undefined,
        genre: b.genre || 'Fiction',
        cover:
          b.cover ||
          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
        rating: Number(b.rating ?? 5.0),
        reviewCount: Number(b.reviewCount ?? 1),
        stock,
        description: b.description || 'Newly curated volume in the Alexandria catalog.',
        synopsis: b.synopsis || 'Comprehensive editorial edition.',
        sampleExcerpt: b.sampleExcerpt || '“Every volume is a gateway to enduring wisdom.”',
        publisher: b.publisher || 'Alexandria Guild Press',
        format: b.format || 'Hardcover',
        featured: Boolean(b.featured),
        bestseller: Boolean(b.bestseller),
        newRelease: Boolean(b.newRelease ?? true),
        shelfLocation: b.shelfLocation || 'Aisle 1 · Shelf A',
        supplierCost: round2(Math.max(0, Number(b.supplierCost ?? 0) || 0))
      };
      state.books.unshift(created);
      recordTx(
        created,
        'INITIAL',
        stock,
        0,
        stock,
        created.id,
        'Initial catalog entry',
        req.principal?.name || 'Staff'
      );
      saveStore(state);
      res.status(201).json(decorateBook(created));
    }
  );

  router.put(
    '/books/:id',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_VENDOR'),
    (req: AuthenticatedRequest, res) => {
      const idx = state.books.findIndex((b) => b.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ status: 404, message: `Book not found: ${req.params.id}` });
        return;
      }
      const existing = state.books[idx];
      const prevStock = existing.stock;
      const nextStock =
        req.body?.stock !== undefined ? Math.max(0, Number(req.body.stock)) : existing.stock;
      const updated: BookRecord = {
        ...existing,
        ...req.body,
        id: existing.id,
        stock: nextStock,
        price: req.body?.price !== undefined ? round2(Number(req.body.price)) : existing.price,
        supplierCost:
          req.body?.supplierCost !== undefined
            ? round2(Number(req.body.supplierCost))
            : existing.supplierCost
      };
      state.books[idx] = updated;
      if (nextStock !== prevStock) {
        recordTx(
          updated,
          'ADJUSTMENT',
          nextStock - prevStock,
          prevStock,
          nextStock,
          updated.id,
          'Catalog record update',
          req.principal?.name || 'Staff'
        );
      }
      saveStore(state);
      res.json(decorateBook(updated));
    }
  );

  router.patch(
    '/books/:id/stock',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req: AuthenticatedRequest, res) => {
      const book = state.books.find((b) => b.id === req.params.id);
      if (!book) {
        res.status(404).json({ status: 404, message: `Book not found: ${req.params.id}` });
        return;
      }
      const prevStock = book.stock;
      const nextStock = Math.max(0, Number(req.body?.stock ?? prevStock));
      book.stock = nextStock;
      recordTx(
        book,
        'ADJUSTMENT',
        nextStock - prevStock,
        prevStock,
        nextStock,
        book.id,
        req.body?.notes || 'Manual stock update',
        req.principal?.name || 'Staff'
      );
      saveStore(state);
      res.json(decorateBook(book));
    }
  );

  router.delete('/books/:id', requireRoles('ROLE_ADMIN'), (req, res) => {
    const idx = state.books.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ status: 404, message: `Book not found: ${req.params.id}` });
      return;
    }
    const referencedInOrder = state.orders.some((o) =>
      o.items.some((item) => item.bookId === req.params.id)
    );
    if (referencedInOrder) {
      res.status(400).json({
        status: 400,
        message: 'Cannot delete book with existing order history. Set stock to 0 instead.'
      });
      return;
    }
    state.books.splice(idx, 1);
    saveStore(state);
    res.json({ message: 'Book deleted successfully', id: req.params.id });
  });

  // ==================== Inventory ====================
  router.get('/inventory/low-stock', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (_req, res) => {
    res.json(state.books.filter((b) => b.stock <= 5).map(decorateBook));
  });

  router.get('/inventory/transactions', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (_req, res) => {
    res.json(state.transactions);
  });

  router.get(
    '/inventory/books/:bookId/transactions',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req, res) => {
      res.json(state.transactions.filter((t) => t.bookId === req.params.bookId));
    }
  );

  // ==================== Customers ====================
  router.get('/customers', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (_req, res) => {
    res.json(state.users.filter((u) => u.role === 'customer').map(sanitizeUser));
  });

  router.get('/customers/search', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const customers = state.users.filter((u) => u.role === 'customer');
    if (!q) {
      res.json(customers.map(sanitizeUser));
      return;
    }
    res.json(
      customers
        .filter(
          (c) =>
            c.id.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            (c.phone || '').toLowerCase().includes(q)
        )
        .map(sanitizeUser)
    );
  });

  router.get(
    '/customers/:id',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req, res) => {
      const cust = state.users.find(
        (u) => u.role === 'customer' && u.id.toLowerCase() === req.params.id.toLowerCase()
      );
      if (!cust) {
        res.status(404).json({ status: 404, message: `Customer not found with ID: ${req.params.id}` });
        return;
      }
      res.json(sanitizeUser(cust));
    }
  );

  router.get(
    '/customers/:id/orders',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req, res) => {
      const cust = state.users.find((u) => u.id === req.params.id);
      const email = cust?.email?.toLowerCase();
      res.json(
        state.orders.filter(
          (o) => o.customerId === req.params.id || (email && o.customerEmail.toLowerCase() === email)
        )
      );
    }
  );

  router.put(
    '/customers/:id',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req, res) => {
      const idx = state.users.findIndex((u) => u.id === req.params.id && u.role === 'customer');
      if (idx === -1) {
        res.status(404).json({ status: 404, message: `Customer not found with ID: ${req.params.id}` });
        return;
      }
      const c = state.users[idx];
      const body = req.body || {};
      state.users[idx] = {
        ...c,
        name: body.name ? String(body.name).trim() : c.name,
        phone: body.phone !== undefined ? body.phone : c.phone,
        address: body.address !== undefined ? body.address : c.address,
        city: body.city !== undefined ? body.city : c.city,
        zipCode: body.zipCode !== undefined ? body.zipCode : c.zipCode,
        bio: body.bio !== undefined ? body.bio : c.bio,
        avatar: body.avatar || c.avatar,
        favoriteGenres: body.favoriteGenres !== undefined ? body.favoriteGenres : c.favoriteGenres,
        readingGoal: body.readingGoal !== undefined ? Number(body.readingGoal) : c.readingGoal
      };
      saveStore(state);
      res.json(sanitizeUser(state.users[idx]));
    }
  );

  // ==================== Orders ====================
  router.get(
    '/orders',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER', 'ROLE_VENDOR'),
    (req: AuthenticatedRequest, res) => {
      if (req.principal?.authorityRole === 'ROLE_CUSTOMER') {
        const email = req.principal.email.toLowerCase();
        res.json(
          state.orders.filter(
            (o) => o.customerId === req.principal!.id || o.customerEmail.toLowerCase() === email
          )
        );
        return;
      }
      res.json(state.orders);
    }
  );

  router.get(
    '/orders/customer/:customerId',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req, res) => {
      const cust = state.users.find((u) => u.id === req.params.customerId);
      const email = cust?.email?.toLowerCase();
      res.json(
        state.orders.filter(
          (o) =>
            o.customerId === req.params.customerId || (email && o.customerEmail.toLowerCase() === email)
        )
      );
    }
  );

  router.get(
    '/orders/:id',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req, res) => {
      const order = state.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ status: 404, message: `Order not found with ID: ${req.params.id}` });
        return;
      }
      res.json(order);
    }
  );

  router.post(
    '/orders',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req: AuthenticatedRequest, res) => {
      const body = req.body || {};
      const itemsReq = Array.isArray(body.items) ? body.items : [];
      if (itemsReq.length === 0) {
        res.status(400).json({ status: 400, message: 'Order must contain at least one item' });
        return;
      }

      // Validate all books and stock availability first (atomic check)
      const resolvedItems: { book: BookRecord; quantity: number }[] = [];
      for (const itemReq of itemsReq) {
        const book = state.books.find((b) => b.id === itemReq.bookId);
        if (!book) {
          res.status(404).json({ status: 404, message: `Book not found: ${itemReq.bookId}` });
          return;
        }
        const qty = Number(itemReq.quantity || 0);
        if (qty <= 0) {
          res.status(400).json({ status: 400, message: `Invalid quantity for "${book.title}"` });
          return;
        }
        if (book.stock < qty) {
          res.status(400).json({
            status: 400,
            message: `Insufficient stock for "${book.title}". Available: ${book.stock}, requested: ${qty}`
          });
          return;
        }
        resolvedItems.push({ book, quantity: qty });
      }

      const customer =
        state.users.find(
          (u) =>
            u.role === 'customer' &&
            ((body.customerId && u.id === body.customerId) ||
              (body.customerEmail && u.email.toLowerCase() === String(body.customerEmail).trim().toLowerCase()))
        ) || null;

      let subtotal = 0;
      for (const { book, quantity } of resolvedItems) {
        subtotal += book.price * quantity;
      }
      subtotal = round2(subtotal);

      const requestedCredits = Number(body.creditsUsed ?? 0);
      if (requestedCredits < 0) {
        res.status(400).json({ status: 400, message: 'Credits used cannot be negative' });
        return;
      }
      if (customer && requestedCredits > customer.membershipCredits + 0.001) {
        res.status(400).json({ status: 400, message: "Requested credits exceed customer's available balance" });
        return;
      }

      let code = 1000 + Math.floor(Math.random() * 9000);
      while (state.orders.some((o) => o.id === `ORD-${code}`)) {
        code = 1000 + Math.floor(Math.random() * 9000);
      }
      const orderId = `ORD-${code}`;
      const actor = req.principal?.name || 'Checkout';

      const orderItems: OrderItemRecord[] = resolvedItems.map(({ book, quantity }) => {
        const prevStock = book.stock;
        book.stock = prevStock - quantity;
        recordTx(book, 'SALE', -quantity, prevStock, book.stock, orderId, `Sold via ${body.handledByRole || 'Checkout'}`, actor);
        return {
          bookId: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          price: book.price,
          quantity
        };
      });

      const applicableCredits = round2(Math.min(requestedCredits, subtotal));
      const tax = round2(subtotal * 0.05);
      const total = round2(Math.max(0, subtotal + tax - applicableCredits));
      const creditsEarned = round2(subtotal * 0.05);

      if (customer) {
        customer.membershipCredits = round2(Math.max(0, customer.membershipCredits - applicableCredits + creditsEarned));
      }

      const newOrder: OrderRecord = {
        id: orderId,
        customerId: customer ? customer.id : body.customerId || 'WALK-IN',
        customerName: String(body.customerName || customer?.name || 'Walk-in Patron').trim(),
        customerEmail: String(body.customerEmail || customer?.email || 'patron@alexandriabooks.com').trim(),
        items: orderItems,
        subtotal,
        creditsUsed: applicableCredits,
        tax,
        total,
        creditsEarned,
        paymentMethod: body.paymentMethod || 'Card',
        paymentDetails: body.paymentDetails || 'Processed at checkout',
        paymentStatus: 'Paid',
        transactionReference: `TXN-${Date.now().toString(36).toUpperCase()}`,
        status: 'Completed',
        createdAt: formatDateTimeLabel(),
        handledByRole: body.handledByRole || 'Customer Self-Checkout',
        invoiceNumber: `INV-2026-${code}`
      };

      state.orders.unshift(newOrder);
      saveStore(state);
      res.status(201).json(newOrder);
    }
  );

  router.put(
    '/orders/:id/cancel',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_CUSTOMER'),
    (req: AuthenticatedRequest, res) => {
      const order = state.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ status: 404, message: `Order not found with ID: ${req.params.id}` });
        return;
      }
      if (order.status.toLowerCase() === 'cancelled') {
        res.status(400).json({ status: 400, message: `Order ${order.id} is already cancelled` });
        return;
      }
      const actor = req.principal?.name || 'System';
      for (const item of order.items) {
        const book = state.books.find((b) => b.id === item.bookId);
        if (book) {
          const prev = book.stock;
          book.stock = prev + item.quantity;
          recordTx(book, 'RETURN', item.quantity, prev, book.stock, order.id, 'Order cancelled stock restore', actor);
        }
      }
      const customer = state.users.find((u) => u.id === order.customerId && u.role === 'customer');
      if (customer) {
        customer.membershipCredits = round2(
          Math.max(0, customer.membershipCredits - order.creditsEarned + order.creditsUsed)
        );
      }
      order.status = 'Cancelled';
      order.paymentStatus = 'Refunded';
      saveStore(state);
      res.json(order);
    }
  );

  // ==================== Demands ====================
  router.get('/demands', requireAuth, (_req, res) => {
    res.json(state.demands);
  });

  router.post('/demands', requireAuth, (req, res) => {
    const body = req.body || {};
    let id = `DMD-${100 + Math.floor(Math.random() * 900)}`;
    while (state.demands.some((d) => d.id === id)) {
      id = `DMD-${100 + Math.floor(Math.random() * 900)}`;
    }
    const created: DemandRecord = {
      id,
      customerId: body.customerId || 'WALK-IN',
      customerName: body.customerName || 'Patron',
      customerEmail: body.customerEmail || '',
      customerPhone: body.customerPhone,
      bookTitle: body.bookTitle || 'Requested Volume',
      bookAuthor: body.bookAuthor || 'Unknown Author',
      isbn: body.isbn,
      genre: body.genre,
      notes: body.notes,
      urgency: body.urgency || 'Standard',
      status: 'Pending Review',
      createdAt: formatDateIso()
    };
    state.demands.unshift(created);
    saveStore(state);
    res.status(201).json(created);
  });

  router.put(
    '/demands/:id/status',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_VENDOR'),
    (req, res) => {
      const demand = state.demands.find((d) => d.id === req.params.id);
      if (!demand) {
        res.status(404).json({ status: 404, message: `Demand not found: ${req.params.id}` });
        return;
      }
      demand.status = req.body?.status || demand.status;
      if (req.body?.vendorPoNumber !== undefined) {
        demand.vendorPoNumber = req.body.vendorPoNumber;
      }
      saveStore(state);
      res.json(demand);
    }
  );

  // ==================== Vendor Orders ====================
  router.get('/vendor-orders', requireAuth, (_req, res) => {
    res.json(state.vendorOrders);
  });

  router.post('/vendor-orders', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (req, res) => {
    const body = req.body || {};
    let poNumber = `PO-2026-${100 + Math.floor(Math.random() * 899)}`;
    while (state.vendorOrders.some((vo) => vo.id === poNumber)) {
      poNumber = `PO-2026-${100 + Math.floor(Math.random() * 899)}`;
    }
    const itemsRaw = Array.isArray(body.items) ? body.items : [];
    let totalQuantity = 0;
    let totalAmount = 0;
    const items: VendorOrderItemRecord[] = itemsRaw.map((it: any) => {
      const qty = Number(it.quantity || 0);
      const unitPrice = round2(Number(it.unitWholesalePrice || 0));
      const lineTotal = round2(qty * unitPrice);
      totalQuantity += qty;
      totalAmount += lineTotal;
      return {
        bookId: it.bookId,
        title: it.title,
        author: it.author || 'Unknown Author',
        isbn: it.isbn || 'N/A',
        quantity: qty,
        unitWholesalePrice: unitPrice,
        totalPrice: lineTotal
      };
    });

    const created: VendorOrderRecord = {
      id: poNumber,
      orderNumber: poNumber,
      placedByRole: body.placedByRole || 'Manager',
      placedByName: body.placedByName || 'Clara Oswald',
      placedById: body.placedById || 'MGR-001',
      vendorId: body.vendorId || 'VND-501',
      vendorCompany: body.vendorCompany || 'Apex Literary & University Distributors (Kolkata & National)',
      items,
      totalQuantity,
      totalAmount: round2(totalAmount),
      status: 'Pending Confirmation',
      priority: body.priority || 'Standard',
      orderDate: formatDateIso(),
      expectedDeliveryDate: body.expectedDeliveryDate,
      notes: body.notes,
      linkedDemandId: body.linkedDemandId
    };
    state.vendorOrders.unshift(created);

    if (created.linkedDemandId) {
      const linkedDemand = state.demands.find((d) => d.id === created.linkedDemandId);
      if (linkedDemand) {
        linkedDemand.status = 'Order Placed with Vendor';
        linkedDemand.vendorPoNumber = created.orderNumber;
      }
    }

    saveStore(state);
    res.status(201).json(created);
  });

  const findCatalogBookForSupplyItem = (item: {
    bookId?: string;
    isbn?: string;
    bookTitle?: string;
    title?: string;
  }): BookRecord | undefined => {
    if (item.bookId) {
      const byId = state.books.find((b) => b.id === item.bookId);
      if (byId) return byId;
    }
    const cleanIsbn = (item.isbn || '').trim().toLowerCase();
    if (cleanIsbn && cleanIsbn !== 'n/a' && cleanIsbn !== '978-0000000000') {
      const byIsbn = state.books.find((b) => b.isbn.trim().toLowerCase() === cleanIsbn);
      if (byIsbn) return byIsbn;
    }
    const title = (item.bookTitle || item.title || '').trim().toLowerCase();
    if (title) {
      return state.books.find(
        (b) =>
          b.title.trim().toLowerCase() === title ||
          b.title.trim().toLowerCase().includes(title) ||
          title.includes(b.title.trim().toLowerCase())
      );
    }
    return undefined;
  };

  const acceptShipmentRecord = (shipment: ShipmentRecord, actor: string): void => {
    const linkedVo = shipment.purchaseOrderId
      ? state.vendorOrders.find((v) => v.id === shipment.purchaseOrderId)
      : undefined;

    for (const item of shipment.items) {
      const qty = Math.max(0, Math.floor(Number(item.quantity || 0)));
      if (qty <= 0) continue;
      const book = findCatalogBookForSupplyItem(item);
      if (book) {
        const prev = book.stock;
        book.stock = prev + qty;
        recordTx(
          book,
          'RESTOCK',
          qty,
          prev,
          book.stock,
          shipment.id,
          `Restocked via shipment ${shipment.id}`,
          actor
        );
        for (const d of state.demands) {
          const matchesDemand =
            (linkedVo?.linkedDemandId && d.id === linkedVo.linkedDemandId) ||
            (linkedVo?.orderNumber && d.vendorPoNumber === linkedVo.orderNumber) ||
            d.bookTitle.trim().toLowerCase() === book.title.trim().toLowerCase() ||
            (d.isbn && book.isbn && d.isbn.trim().toLowerCase() === book.isbn.trim().toLowerCase());
          if (matchesDemand && d.status !== 'Arrived in Stock') {
            d.status = 'Arrived in Stock';
          }
        }
      }
    }

    shipment.status = 'Accepted into Stock';
    shipment.receivedDate = formatDateIso();
    if (linkedVo) {
      linkedVo.status = 'Accepted into Stock';
      linkedVo.deliveredDate = linkedVo.deliveredDate || formatDateIso();
    }
  };

  router.put(
    '/vendor-orders/:id/status',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_VENDOR'),
    (req: AuthenticatedRequest, res) => {
      const vo = state.vendorOrders.find((v) => v.id === req.params.id);
      if (!vo) {
        res.status(404).json({ status: 404, message: `Vendor order not found: ${req.params.id}` });
        return;
      }

      if (Array.isArray(req.body?.confirmedItems) && req.body.confirmedItems.length > 0) {
        let totalQty = 0;
        let totalAmt = 0;
        vo.items = vo.items.map((item) => {
          const patch = req.body.confirmedItems.find((ci: any) => ci.bookId === item.bookId);
          const nextQty = patch ? Math.max(1, Math.floor(Number(patch.quantity || item.quantity))) : item.quantity;
          const nextPrice = patch
            ? round2(Math.max(0, Number(patch.unitWholesalePrice ?? item.unitWholesalePrice)))
            : item.unitWholesalePrice;
          const lineTotal = round2(nextQty * nextPrice);
          totalQty += nextQty;
          totalAmt += lineTotal;
          return {
            ...item,
            quantity: nextQty,
            unitWholesalePrice: nextPrice,
            totalPrice: lineTotal
          };
        });
        vo.totalQuantity = totalQty;
        vo.totalAmount = round2(totalAmt);
      }

      const status = String(req.body?.status || vo.status);
      const today = formatDateIso();
      vo.status = status;
      if (status.toLowerCase() === 'order confirmed' && !vo.confirmedDate) {
        vo.confirmedDate = today;
      } else if (status.toLowerCase() === 'dispatched' || status.toLowerCase() === 'in transit') {
        if (!vo.dispatchDate) vo.dispatchDate = today;
      } else if (
        status.toLowerCase() === 'delivered to store' ||
        status.toLowerCase() === 'accepted into stock'
      ) {
        if (!vo.deliveredDate) vo.deliveredDate = today;
      }
      if (req.body?.carrier !== undefined) vo.carrier = req.body.carrier;
      if (req.body?.trackingNumber !== undefined) vo.trackingNumber = req.body.trackingNumber;
      if (req.body?.vendorNotes !== undefined) vo.vendorNotes = req.body.vendorNotes;
      if (req.body?.expectedDeliveryDate !== undefined) {
        vo.expectedDeliveryDate = req.body.expectedDeliveryDate;
      }

      if (status.toLowerCase() === 'delivered to store') {
        const hasShipment = state.shipments.some((s) => s.purchaseOrderId === vo.id);
        if (!hasShipment) {
          let shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
          while (state.shipments.some((s) => s.id === shpId)) {
            shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
          }
          state.shipments.unshift({
            id: shpId,
            vendorId: vo.vendorId,
            vendorCompany: vo.vendorCompany,
            items: vo.items.map((it) => ({
              bookId: it.bookId,
              bookTitle: it.title,
              isbn: it.isbn,
              quantity: it.quantity,
              unitWholesaleCost: it.unitWholesalePrice
            })),
            totalWholesaleValue: vo.totalAmount,
            status: 'Arrived at Store',
            trackingNumber: vo.trackingNumber || `TRK-${vo.orderNumber}`,
            carrier: vo.carrier,
            dispatchDate: vo.dispatchDate || today,
            estimatedDeliveryDate: vo.expectedDeliveryDate,
            notes: `Auto-logged consignment for PO ${vo.orderNumber}`,
            purchaseOrderId: vo.id
          });
        }
      }

      saveStore(state);
      res.json(vo);
    }
  );

  router.post(
    '/vendor-orders/:id/accept',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req: AuthenticatedRequest, res) => {
      const vo = state.vendorOrders.find((v) => v.id === req.params.id);
      if (!vo) {
        res.status(404).json({ status: 404, message: `Vendor order not found: ${req.params.id}` });
        return;
      }
      if (vo.status.toLowerCase() === 'accepted into stock') {
        res.status(400).json({ status: 400, message: `Order ${vo.orderNumber} has already been accepted into stock` });
        return;
      }

      const today = formatDateIso();
      let shipment = state.shipments.find(
        (s) => s.purchaseOrderId === vo.id && s.status.toLowerCase() !== 'accepted into stock'
      );

      if (!shipment) {
        let shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
        while (state.shipments.some((s) => s.id === shpId)) {
          shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
        }
        shipment = {
          id: shpId,
          vendorId: vo.vendorId,
          vendorCompany: vo.vendorCompany,
          items: vo.items.map((it) => ({
            bookId: it.bookId,
            bookTitle: it.title,
            isbn: it.isbn,
            quantity: it.quantity,
            unitWholesaleCost: it.unitWholesalePrice
          })),
          totalWholesaleValue: vo.totalAmount,
          status: 'Arrived at Store',
          trackingNumber: vo.trackingNumber || `TRK-${vo.orderNumber}`,
          carrier: vo.carrier || 'Apex Express',
          dispatchDate: vo.dispatchDate || today,
          estimatedDeliveryDate: vo.expectedDeliveryDate,
          notes: `Consignment accepted directly from PO ${vo.orderNumber}`,
          purchaseOrderId: vo.id
        };
        state.shipments.unshift(shipment);
      }

      const actor = req.principal?.name || 'Store Staff';
      acceptShipmentRecord(shipment, actor);
      saveStore(state);
      res.json({ vendorOrder: vo, shipment });
    }
  );

  // ==================== Shipments ====================
  router.get('/shipments', requireAuth, (_req, res) => {
    res.json(state.shipments);
  });

  router.post(
    '/shipments',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER', 'ROLE_VENDOR'),
    (req, res) => {
      const body = req.body || {};
      let shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
      while (state.shipments.some((s) => s.id === shpId)) {
        shpId = `SHP-${100 + Math.floor(Math.random() * 900)}`;
      }
      const itemsRaw = Array.isArray(body.items) ? body.items : [];
      let totalValue = 0;
      const items: ShipmentItemRecord[] = itemsRaw.map((it: any) => {
        const qty = Number(it.quantity || 0);
        const cost = round2(Number(it.unitWholesaleCost || 0));
        totalValue += qty * cost;
        return {
          bookId: it.bookId,
          bookTitle: it.bookTitle,
          isbn: it.isbn || 'N/A',
          quantity: qty,
          unitWholesaleCost: cost
        };
      });
      const created: ShipmentRecord = {
        id: shpId,
        vendorId: body.vendorId || 'VND-501',
        vendorCompany: body.vendorCompany || 'Apex Literary & University Distributors (Kolkata & National)',
        items,
        totalWholesaleValue: round2(totalValue),
        status: body.status || 'Arrived at Store',
        trackingNumber:
          body.trackingNumber && String(body.trackingNumber).trim()
            ? body.trackingNumber
            : `TRK-APEX-${100000 + Math.floor(Math.random() * 899999)}`,
        carrier: body.carrier,
        dispatchDate: body.dispatchDate || formatDateIso(),
        estimatedDeliveryDate: body.estimatedDeliveryDate,
        notes: body.notes,
        purchaseOrderId: body.purchaseOrderId
      };
      state.shipments.unshift(created);
      saveStore(state);
      res.status(201).json(created);
    }
  );

  router.post(
    '/shipments/accept-all',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req: AuthenticatedRequest, res) => {
      const pending = state.shipments.filter(
        (s) => s.status.toLowerCase() !== 'accepted into stock'
      );
      if (pending.length === 0) {
        res.json({ acceptedCount: 0, shipments: [] });
        return;
      }
      const actor = req.principal?.name || 'Store Staff';
      for (const shipment of pending) {
        acceptShipmentRecord(shipment, actor);
      }
      saveStore(state);
      res.json({ acceptedCount: pending.length, shipments: pending });
    }
  );

  router.post(
    '/shipments/:id/accept',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req: AuthenticatedRequest, res) => {
      const shipment = state.shipments.find((s) => s.id === req.params.id);
      if (!shipment) {
        res.status(404).json({ status: 404, message: `Shipment not found: ${req.params.id}` });
        return;
      }
      if (shipment.status.toLowerCase() === 'accepted into stock') {
        res.status(400).json({ status: 400, message: `Shipment ${shipment.id} has already been accepted into stock` });
        return;
      }
      const actor = req.principal?.name || 'Store Staff';
      acceptShipmentRecord(shipment, actor);
      saveStore(state);
      res.json(shipment);
    }
  );

  // ==================== Reviews ====================
  router.get('/reviews', (_req, res) => {
    res.json(state.reviews);
  });

  router.post('/reviews', requireAuth, (req, res) => {
    const body = req.body || {};
    const created: ReviewRecord = {
      id: `rev-${Date.now().toString(36)}`,
      bookId: body.bookId,
      bookTitle: body.bookTitle,
      customerId: body.customerId || 'WALK-IN',
      customerName: body.customerName || 'Reader',
      rating: Math.max(1, Math.min(5, Number(body.rating || 5))),
      comment: String(body.comment || '').trim(),
      createdAt: 'Just now',
      verifiedPurchase: Boolean(body.verifiedPurchase ?? true)
    };
    state.reviews.unshift(created);
    saveStore(state);
    res.status(201).json(created);
  });

  // ==================== Reports ====================
  router.get('/reports/summary', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (_req, res) => {
    const activeOrders = state.orders.filter((o) => o.status.toLowerCase() !== 'cancelled');
    let totalRevenue = 0;
    let totalBooksSold = 0;
    let totalCreditsIssued = 0;
    const genreBreakdown: Record<string, number> = {};
    const paymentBreakdown: Record<string, number> = {};
    const bookSalesMap = new Map<
      string,
      { bookId: string; title: string; author: string; isbn: string; unitsSold: number; totalRevenue: number }
    >();

    for (const o of activeOrders) {
      totalRevenue += o.total;
      totalCreditsIssued += o.creditsEarned;
      const pm = o.paymentMethod || 'Cash';
      paymentBreakdown[pm] = round2((paymentBreakdown[pm] || 0) + o.total);

      for (const item of o.items) {
        totalBooksSold += item.quantity;
        const book = state.books.find((b) => b.id === item.bookId);
        const genre = book?.genre || 'Other';
        const lineRev = round2(item.price * item.quantity);
        genreBreakdown[genre] = round2((genreBreakdown[genre] || 0) + lineRev);

        const existing = bookSalesMap.get(item.bookId) || {
          bookId: item.bookId,
          title: item.title,
          author: item.author,
          isbn: item.isbn,
          unitsSold: 0,
          totalRevenue: 0
        };
        existing.unitsSold += item.quantity;
        existing.totalRevenue = round2(existing.totalRevenue + lineRev);
        bookSalesMap.set(item.bookId, existing);
      }
    }

    const bestSellingBooks = Array.from(bookSalesMap.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);
    const lowStockAlertCount = state.books.filter((b) => b.stock <= 5).length;

    res.json({
      totalRevenue: round2(totalRevenue),
      totalOrders: activeOrders.length,
      totalBooksSold,
      totalCreditsIssued: round2(totalCreditsIssued),
      genreBreakdown,
      paymentBreakdown,
      bestSellingBooks,
      lowStockAlertCount
    });
  });

  router.get('/reports/low-stock', requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'), (_req, res) => {
    res.json(state.books.filter((b) => b.stock <= 5).map(decorateBook));
  });

  router.get(
    '/reports/best-selling-books',
    requireRoles('ROLE_ADMIN', 'ROLE_CASHIER'),
    (req, res) => {
      const limit = Number(req.query.limit || 10);
      const activeOrders = state.orders.filter((o) => o.status.toLowerCase() !== 'cancelled');
      const map = new Map<
        string,
        { bookId: string; title: string; author: string; isbn: string; unitsSold: number; totalRevenue: number }
      >();
      for (const o of activeOrders) {
        for (const item of o.items) {
          const entry = map.get(item.bookId) || {
            bookId: item.bookId,
            title: item.title,
            author: item.author,
            isbn: item.isbn,
            unitsSold: 0,
            totalRevenue: 0
          };
          entry.unitsSold += item.quantity;
          entry.totalRevenue = round2(entry.totalRevenue + item.price * item.quantity);
          map.set(item.bookId, entry);
        }
      }
      res.json(Array.from(map.values()).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, limit));
    }
  );

  return router;
}
