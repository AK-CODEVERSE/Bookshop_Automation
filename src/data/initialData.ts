import { User, Book, Order, CustomerDemand, SupplyShipment, Review, VendorOrder } from '../types';

export const DEMO_USERS: Record<string, User> = {
  customer: {
    id: 'CUST-8421',
    name: 'Elena Vance',
    email: 'elena.vance@reader.org',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    phone: '+91 98301 23456',
    address: '14/1A College Street, Boi Para',
    city: 'Kolkata',
    zipCode: '700073',
    membershipCredits: 450.00, // Accrued credits in INR
    joinedDate: 'Joined Oct 2024'
  },
  shopkeeper: {
    id: 'STF-102',
    name: 'Arthur Pendelton',
    email: 'arthur.p@alexandriabooks.com',
    role: 'shopkeeper',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    phone: '+91 (33) 2241-2665',
    membershipCredits: 0,
    staffTitle: 'Lead Cashier & Inventory Registrar',
    joinedDate: 'Staff since 2022'
  },
  vendor: {
    id: 'VND-501',
    name: 'Marcus Sterling',
    email: 'm.sterling@apexpublishers.com',
    role: 'vendor',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    phone: '+91 98310 98765',
    membershipCredits: 0,
    vendorCompany: 'Apex Literary & University Distributors (Kolkata & National)',
    joinedDate: 'Verified Supplier'
  },
  manager: {
    id: 'MGR-001',
    name: 'Clara Oswald',
    email: 'clara.oswald@alexandriabooks.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    phone: '+91 (33) 2241-2668',
    membershipCredits: 0,
    staffTitle: 'General Operations & Procurement Director',
    joinedDate: 'Director since 2020'
  }
};

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'book-1',
    title: 'The Shadow of the Wind',
    author: 'Carlos Ruiz Zafón',
    isbn: '978-0143034902',
    price: 699.00,
    originalPrice: 850.00,
    genre: 'Fiction',
    cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 142,
    stock: 9,
    description: 'A labyrinthine tale set in postwar Barcelona about a forgotten library of rare books and a cursed author.',
    synopsis: 'Barcelona, 1945: A city slowly heals in the aftermath of the Spanish Civil War. Daniel, an antiquarian book dealer’s son who mourns the loss of his mother, finds solace in a mysterious book entitled The Shadow of the Wind, by one Julián Carax.',
    sampleExcerpt: '“Every book, every volume you see here, has a soul. The soul of the person who wrote it and of those who read it and lived and dreamed with it. Every time a book changes hands, every time someone runs his eyes down its pages, its spirit grows and strengthens.”',
    publisher: 'Penguin Classics',
    format: 'Hardcover',
    featured: true,
    bestseller: true,
    shelfLocation: 'Aisle 2 · Shelf A',
    supplierCost: 380.00
  },
  {
    id: 'book-2',
    title: 'Meditations: The Emperor’s Handbook',
    author: 'Marcus Aurelius',
    isbn: '978-0812968255',
    price: 499.00,
    originalPrice: 599.00,
    genre: 'Philosophy',
    cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 98,
    stock: 14,
    description: 'Timeless Stoic reflections on duty, inner fortitude, resilience, and cultivating stillness in chaotic times.',
    synopsis: 'Written in Greek without any intention of publication, the personal reflections of Marcus Aurelius offer a fascinating mind in dialogue with itself about wisdom and virtuous conduct.',
    sampleExcerpt: '“When you arise in the morning think of what a privilege it is to be alive: to think, to enjoy, to love... You have power over your mind - not outside events. Realize this, and you will find strength.”',
    publisher: 'Modern Library',
    format: 'Hardcover',
    featured: true,
    shelfLocation: 'Aisle 4 · Shelf C',
    supplierCost: 270.00
  },
  {
    id: 'book-3',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    isbn: '978-0593318171',
    price: 550.00,
    originalPrice: 650.00,
    genre: 'Fiction',
    cover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviewCount: 67,
    stock: 2, // Low stock
    description: 'Nobel laureate Kazuo Ishiguro’s luminous story of an Artificial Friend who observes human longing and sacrifice.',
    synopsis: 'Klara is an Artificial Friend with outstanding observational qualities, who, from her place in the store, watches carefully the behavior of those who come in to browse and of those who pass on the street outside.',
    sampleExcerpt: '“Do you believe in the human heart? I don’t mean simply the organ, obviously. But do you think there is something that makes each of us special and individual?”',
    publisher: 'Knopf Doubleday',
    format: 'Hardcover',
    bestseller: true,
    shelfLocation: 'Aisle 2 · Shelf B',
    supplierCost: 310.00
  },
  {
    id: 'book-4',
    title: 'Cosmos: A Personal Voyage',
    author: 'Carl Sagan',
    isbn: '978-0345539434',
    price: 899.00,
    originalPrice: 1050.00,
    genre: 'Science & Tech',
    cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 210,
    stock: 0, // OUT OF STOCK to demonstrate customer demand!
    description: 'The monumental journey exploring science, civilization, human exploration, and our cosmic perspective.',
    synopsis: 'Cosmos retraces the fourteen billion years of cosmic evolution that transformed matter into consciousness, exploring such topics as the origin of life, the brain, Egyptian hieroglyphics, and extraterrestrial intelligence.',
    sampleExcerpt: '“The cosmos is within us. We are made of star-stuff. We are a way for the cosmos to know itself.”',
    publisher: 'Ballantine Books',
    format: 'Collector Edition',
    featured: true,
    shelfLocation: 'Aisle 5 · Shelf E',
    supplierCost: 520.00
  },
  {
    id: 'book-5',
    title: 'The Map of Knowledge: How Classical Ideas Were Lost and Found',
    author: 'Violet Moller',
    isbn: '978-1101974063',
    price: 599.00,
    originalPrice: 750.00,
    genre: 'History & Biography',
    cover: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviewCount: 44,
    stock: 6,
    description: 'A vibrant narrative journey tracking Euclid, Galen, and Ptolemy across Alexandria, Baghdad, and Venice.',
    synopsis: 'A dazzling history of the preservation of classical science and mathematics across the Arab world and Christian Europe during the Middle Ages.',
    sampleExcerpt: '“Manuscripts survived floods, fires, wars, and indifference through the painstaking labors of scholars in Alexandria, Baghdad, and Córdoba.”',
    publisher: 'Anchor Books',
    format: 'Paperback',
    newRelease: true,
    shelfLocation: 'Aisle 3 · Shelf A',
    supplierCost: 340.00
  },
  {
    id: 'book-6',
    title: 'Selected Poems of Rilke: The Book of Hours',
    author: 'Rainer Maria Rilke',
    isbn: '978-1594481567',
    price: 450.00,
    originalPrice: 550.00,
    genre: 'Poetry & Art',
    cover: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 89,
    stock: 11,
    description: 'Incandescent verse of solitude, spiritual seeking, transformation, and quiet ecstasy.',
    synopsis: 'Rilke’s early masterpiece in an evocative translation capturing the depth of his meditative mysticism.',
    sampleExcerpt: '“Let everything happen to you: beauty and terror. Just keep going. No feeling is final.”',
    publisher: 'Riverhead Books',
    format: 'Paperback',
    shelfLocation: 'Aisle 1 · Shelf D',
    supplierCost: 250.00
  },
  {
    id: 'book-7',
    title: 'Gödel, Escher, Bach: An Eternal Golden Braid',
    author: 'Douglas Hofstadter',
    isbn: '978-0465026562',
    price: 999.00,
    originalPrice: 1200.00,
    genre: 'Science & Tech',
    cover: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 178,
    stock: 0, // OUT OF STOCK to demonstrate customer demand!
    description: 'Pulitzer Prize-winning exploration of minds, machines, self-reference, fugues, and strange loops.',
    synopsis: 'A brilliant polymathic masterpiece demonstrating how cognitive patterns and animate intelligence emerge from inanimate formal systems.',
    sampleExcerpt: '“Meaning lies in the relations between symbols, not within the individual marks themselves.”',
    publisher: 'Basic Books',
    format: 'Collector Edition',
    featured: true,
    shelfLocation: 'Aisle 5 · Shelf B',
    supplierCost: 580.00
  },
  {
    id: 'book-8',
    title: 'The Iliad & The Odyssey (Deluxe Leather Edition)',
    author: 'Homer',
    isbn: '978-0140449136',
    price: 1499.00,
    originalPrice: 1800.00,
    genre: 'Classics',
    cover: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 95,
    stock: 5,
    description: 'The twin cornerstones of Western epic poetry presented with gilded edges and historical cartography.',
    synopsis: 'Robert Fagles’s celebrated translation of the wrath of Achilles and Odysseus’ ten-year voyage back to Ithaca.',
    sampleExcerpt: '“Sing in me, Muse, and through me tell the story of that man skilled in all ways of contending...”',
    publisher: 'Penguin Classics Deluxe',
    format: 'Hardcover',
    bestseller: true,
    shelfLocation: 'Aisle 1 · Shelf A',
    supplierCost: 890.00
  }
];

export const INITIAL_ORDERS: Order[] = [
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
        price: 699.00,
        quantity: 1
      },
      {
        bookId: 'book-2',
        title: 'Meditations: The Emperor’s Handbook',
        author: 'Marcus Aurelius',
        isbn: '978-0812968255',
        price: 499.00,
        quantity: 1
      }
    ],
    subtotal: 1198.00,
    creditsUsed: 100.00,
    tax: 60.00,
    total: 1158.00,
    creditsEarned: 59.90, // 5% of subtotal
    paymentMethod: 'UPI/Digital Wallet',
    paymentDetails: 'UPI ID: elena.v@okhdfcbank',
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
        title: 'Selected Poems of Rilke',
        author: 'Rainer Maria Rilke',
        isbn: '978-1594481567',
        price: 450.00,
        quantity: 2
      }
    ],
    subtotal: 900.00,
    creditsUsed: 0,
    tax: 45.00,
    total: 945.00,
    creditsEarned: 45.00,
    paymentMethod: 'Card',
    paymentDetails: 'RuPay card ending in 8812',
    status: 'Completed',
    createdAt: '2026-09-20 · 11:15',
    handledByRole: 'Shopkeeper POS Terminal',
    invoiceNumber: 'INV-2026-8872'
  }
];

export const INITIAL_DEMANDS: CustomerDemand[] = [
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
];

export const INITIAL_SHIPMENTS: SupplyShipment[] = [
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
        unitWholesaleCost: 520.00
      },
      {
        bookId: 'book-3',
        bookTitle: 'Klara and the Sun',
        isbn: '978-0593318171',
        quantity: 10,
        unitWholesaleCost: 310.00
      }
    ],
    totalWholesaleValue: 10900.00,
    status: 'Arrived at Store', // Ready to be accepted by Shopkeeper/Manager!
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
        unitWholesaleCost: 380.00
      }
    ],
    totalWholesaleValue: 7600.00,
    status: 'Accepted into Stock',
    trackingNumber: 'TRK-APEX-980112',
    dispatchDate: '2026-09-18',
    receivedDate: '2026-09-19',
    notes: 'Standard replenishment batch for Kolkata stores.'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    bookId: 'book-1',
    bookTitle: 'The Shadow of the Wind',
    customerId: 'CUST-8421',
    customerName: 'Elena Vance',
    rating: 5,
    comment: 'The atmosphere of this College Street bookstore and the edition quality is unmatched. Received my 5% membership credits immediately upon purchase!',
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
    comment: 'Flawless translation and sturdy binding. The shopkeeper Arthur was kind enough to help me locate it in Aisle 4.',
    createdAt: '4 days ago',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    customerId: 'CUST-8421',
    customerName: 'Elena Vance',
    rating: 5,
    comment: 'When Carl Sagan’s Cosmos was out of stock, I placed a customer demand and was amazed to see it routed to their College Street distributor the same afternoon!',
    createdAt: 'Yesterday',
    verifiedPurchase: true
  }
];

export const INITIAL_VENDOR_ORDERS: VendorOrder[] = [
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
        unitWholesalePrice: 310.00,
        totalPrice: 4650.00
      },
      {
        bookId: 'book-7',
        title: 'Gödel, Escher, Bach: An Eternal Golden Braid',
        author: 'Douglas Hofstadter',
        isbn: '978-0465026562',
        quantity: 5,
        unitWholesalePrice: 580.00,
        totalPrice: 2900.00
      }
    ],
    totalQuantity: 20,
    totalAmount: 7550.00,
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
        unitWholesalePrice: 520.00,
        totalPrice: 7800.00
      }
    ],
    totalQuantity: 15,
    totalAmount: 7800.00,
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
        unitWholesalePrice: 380.00,
        totalPrice: 7600.00
      }
    ],
    totalQuantity: 20,
    totalAmount: 7600.00,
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
];

export const FAQ_DATA = [
  {
    id: 'faq-1',
    category: 'Ordering & Delivery',
    question: 'What payment channels are supported during checkout?',
    answer: 'We support all major Indian credit/debit cards (RuPay, Visa, Mastercard), Instant UPI & Digital Wallets (Google Pay, PhonePe, Paytm, BHIM UPI), and Cash on Counter / Cash on Delivery for reserve-and-collect orders.'
  },
  {
    id: 'faq-2',
    category: 'Membership Credits',
    question: 'How does the Alexandria Membership Credit program work?',
    answer: 'Every registered customer is assigned a unique Customer ID (e.g., CUST-8421). With every completed purchase, you automatically accrue 5% of your subtotal as cash credits. These credits never expire and can be applied directly at checkout as instant rupee discounts (₹1 credit = ₹1).'
  },
  {
    id: 'faq-3',
    category: 'Customer Demand & Out of Stock',
    question: 'What happens when a book I want is out of stock?',
    answer: 'Simply click "Place Customer Demand" on the book card or submit a custom request. Your demand immediately alerts the store manager and cashier ledger, triggering an automated restocking purchase order with our verified publishing distributors across Kolkata and pan-India.'
  },
  {
    id: 'faq-4',
    category: 'Roles & Staff Operations',
    question: 'How are stock counts kept synchronized between the website and store?',
    answer: 'Our inventory ledger is connected in real-time. The moment an online checkout or in-store POS register scan occurs, physical stock counts decrement instantly. When vendor shipments arrive and are approved by the shopkeeper, stock updates instantaneously across the entire platform.'
  },
  {
    id: 'faq-5',
    category: 'Vendor Partnership',
    question: 'How do vendors interact with the Alexandria network?',
    answer: 'Approved publishers and distributors log into their dedicated Vendor Portal to monitor store replenishment orders, update catalog wholesale costs in ₹, and dispatch verified shipment batches with tracking codes.'
  }
];
