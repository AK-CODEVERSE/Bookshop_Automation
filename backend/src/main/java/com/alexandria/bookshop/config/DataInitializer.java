package com.alexandria.bookshop.config;

import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Seeds initial Alexandria Books & Commerce catalog, personnel, customers, orders,
 * demands, vendor POs, shipments, and reviews if the MySQL database is empty.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;
    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;
    private final OrderRepository orderRepository;
    private final CustomerDemandRepository demandRepository;
    private final VendorOrderRepository vendorOrderRepository;
    private final SupplyShipmentRepository shipmentRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(CategoryRepository categoryRepository,
                           BookRepository bookRepository,
                           CustomerRepository customerRepository,
                           EmployeeRepository employeeRepository,
                           OrderRepository orderRepository,
                           CustomerDemandRepository demandRepository,
                           VendorOrderRepository vendorOrderRepository,
                           SupplyShipmentRepository shipmentRepository,
                           ReviewRepository reviewRepository,
                           PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.bookRepository = bookRepository;
        this.customerRepository = customerRepository;
        this.employeeRepository = employeeRepository;
        this.orderRepository = orderRepository;
        this.demandRepository = demandRepository;
        this.vendorOrderRepository = vendorOrderRepository;
        this.shipmentRepository = shipmentRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (bookRepository.count() > 0) {
            log.info("Database already populated ({} books found). Skipping seed initialization.", bookRepository.count());
            return;
        }

        log.info("Seeding Alexandria Bookshop MySQL database with initial catalog, accounts, and ledger data...");
        String defaultHash = passwordEncoder.encode("Alexandria@123");

        // 1. Categories
        Category fiction = saveCategory("Fiction", "Literary & contemporary world fiction");
        Category philosophy = saveCategory("Philosophy", "Classical Stoic and philosophical works");
        Category scienceTech = saveCategory("Science & Tech", "Cosmology, mathematics, computing & discovery");
        Category historyBio = saveCategory("History & Biography", "Historical scholarship & memoirs");
        Category poetryArt = saveCategory("Poetry & Art", "Verse, aesthetics & fine editions");
        Category classics = saveCategory("Classics", "Canonical epics & collector leather editions");

        // 2. Employees (Inheritance: Admin, Cashier, VendorPartner)
        Admin manager = new Admin();
        manager.setId("MGR-001");
        manager.setName("Clara Oswald");
        manager.setEmail("clara.oswald@alexandriabooks.com");
        manager.setPasswordHash(defaultHash);
        manager.setAvatar("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80");
        manager.setPhone("+91 (33) 2241-2668");
        manager.setStaffTitle("General Operations & Procurement Director");
        manager.setJoinedDate("Director since 2020");
        employeeRepository.save(manager);

        Cashier shopkeeper = new Cashier();
        shopkeeper.setId("STF-102");
        shopkeeper.setName("Arthur Pendelton");
        shopkeeper.setEmail("arthur.p@alexandriabooks.com");
        shopkeeper.setPasswordHash(defaultHash);
        shopkeeper.setAvatar("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80");
        shopkeeper.setPhone("+91 (33) 2241-2665");
        shopkeeper.setStaffTitle("Lead Cashier & Inventory Registrar");
        shopkeeper.setJoinedDate("Staff since 2022");
        employeeRepository.save(shopkeeper);

        VendorPartner vendor = new VendorPartner();
        vendor.setId("VND-501");
        vendor.setName("Marcus Sterling");
        vendor.setEmail("m.sterling@apexpublishers.com");
        vendor.setPasswordHash(defaultHash);
        vendor.setAvatar("https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80");
        vendor.setPhone("+91 98310 98765");
        vendor.setVendorCompany("Apex Literary & University Distributors (Kolkata & National)");
        vendor.setJoinedDate("Verified Supplier");
        employeeRepository.save(vendor);

        // 3. Customers
        Customer elena = new Customer();
        elena.setId("CUST-8421");
        elena.setName("Elena Vance");
        elena.setEmail("elena.vance@reader.org");
        elena.setPasswordHash(defaultHash);
        elena.setAvatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80");
        elena.setPhone("+91 98301 23456");
        elena.setAddress("14/1A College Street, Boi Para");
        elena.setCity("Kolkata");
        elena.setZipCode("700073");
        elena.setMembershipCredits(new BigDecimal("450.00"));
        elena.setJoinedDate("Joined Oct 2024");
        customerRepository.save(elena);

        Customer marcus = new Customer();
        marcus.setId("CUST-7719");
        marcus.setName("Marcus Thornton");
        marcus.setEmail("m.thornton@univ.edu");
        marcus.setPasswordHash(defaultHash);
        marcus.setAvatar("https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80");
        marcus.setPhone("+91 98305 77112");
        marcus.setAddress("Presidency Campus Quarters, College Street");
        marcus.setCity("Kolkata");
        marcus.setZipCode("700073");
        marcus.setMembershipCredits(new BigDecimal("195.00"));
        marcus.setJoinedDate("Joined Jan 2025");
        customerRepository.save(marcus);

        // 4. Books (8 initial titles)
        Book b1 = createBook("book-1", "The Shadow of the Wind", "Carlos Ruiz Zafón", "978-0143034902",
                "699.00", "850.00", fiction,
                "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
                4.9, 142, 9,
                "A labyrinthine tale set in postwar Barcelona about a forgotten library of rare books and a cursed author.",
                "Barcelona, 1945: A city slowly heals in the aftermath of the Spanish Civil War. Daniel, an antiquarian book dealer’s son who mourns the loss of his mother, finds solace in a mysterious book entitled The Shadow of the Wind, by one Julián Carax.",
                "“Every book, every volume you see here, has a soul. The soul of the person who wrote it and of those who read it and lived and dreamed with it.”",
                "Penguin Classics", "Hardcover", true, true, false, "Aisle 2 · Shelf A", "380.00");

        Book b2 = createBook("book-2", "Meditations: The Emperor’s Handbook", "Marcus Aurelius", "978-0812968255",
                "499.00", "599.00", philosophy,
                "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
                4.8, 98, 14,
                "Timeless Stoic reflections on duty, inner fortitude, resilience, and cultivating stillness in chaotic times.",
                "Written in Greek without any intention of publication, the personal reflections of Marcus Aurelius offer a fascinating mind in dialogue with itself about wisdom and virtuous conduct.",
                "“When you arise in the morning think of what a privilege it is to be alive: to think, to enjoy, to love... You have power over your mind - not outside events.”",
                "Modern Library", "Hardcover", true, false, false, "Aisle 4 · Shelf C", "270.00");

        Book b3 = createBook("book-3", "Klara and the Sun", "Kazuo Ishiguro", "978-0593318171",
                "550.00", "650.00", fiction,
                "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80",
                4.7, 67, 2,
                "Nobel laureate Kazuo Ishiguro’s luminous story of an Artificial Friend who observes human longing and sacrifice.",
                "Klara is an Artificial Friend with outstanding observational qualities, who watches carefully the behavior of those who come in to browse.",
                "“Do you believe in the human heart? I don’t mean simply the organ, obviously.”",
                "Knopf Doubleday", "Hardcover", false, true, false, "Aisle 2 · Shelf B", "310.00");

        Book b4 = createBook("book-4", "Cosmos: A Personal Voyage", "Carl Sagan", "978-0345539434",
                "899.00", "1050.00", scienceTech,
                "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
                5.0, 210, 0,
                "The monumental journey exploring science, civilization, human exploration, and our cosmic perspective.",
                "Cosmos retraces the fourteen billion years of cosmic evolution that transformed matter into consciousness.",
                "“The cosmos is within us. We are made of star-stuff. We are a way for the cosmos to know itself.”",
                "Ballantine Books", "Collector Edition", true, false, false, "Aisle 5 · Shelf E", "520.00");

        createBook("book-5", "The Map of Knowledge: How Classical Ideas Were Lost and Found", "Violet Moller", "978-1101974063",
                "599.00", "750.00", historyBio,
                "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80",
                4.6, 44, 6,
                "A vibrant narrative journey tracking Euclid, Galen, and Ptolemy across Alexandria, Baghdad, and Venice.",
                "A dazzling history of the preservation of classical science and mathematics across the Arab world and Christian Europe.",
                "“Manuscripts survived floods, fires, wars, and indifference through the painstaking labors of scholars in Alexandria, Baghdad, and Córdoba.”",
                "Anchor Books", "Paperback", false, false, true, "Aisle 3 · Shelf A", "340.00");

        Book b6 = createBook("book-6", "Selected Poems of Rilke: The Book of Hours", "Rainer Maria Rilke", "978-1594481567",
                "450.00", "550.00", poetryArt,
                "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
                4.9, 89, 11,
                "Incandescent verse of solitude, spiritual seeking, transformation, and quiet ecstasy.",
                "Rilke’s early masterpiece in an evocative translation capturing the depth of his meditative mysticism.",
                "“Let everything happen to you: beauty and terror. Just keep going. No feeling is final.”",
                "Riverhead Books", "Paperback", false, false, false, "Aisle 1 · Shelf D", "250.00");

        createBook("book-7", "Gödel, Escher, Bach: An Eternal Golden Braid", "Douglas Hofstadter", "978-0465026562",
                "999.00", "1200.00", scienceTech,
                "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80",
                4.9, 178, 0,
                "Pulitzer Prize-winning exploration of minds, machines, self-reference, fugues, and strange loops.",
                "A brilliant polymathic masterpiece demonstrating how cognitive patterns emerge from inanimate formal systems.",
                "“Meaning lies in the relations between symbols, not within the individual marks themselves.”",
                "Basic Books", "Collector Edition", true, false, false, "Aisle 5 · Shelf B", "580.00");

        createBook("book-8", "The Iliad & The Odyssey (Deluxe Leather Edition)", "Homer", "978-0140449136",
                "1499.00", "1800.00", classics,
                "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80",
                4.8, 95, 5,
                "The twin cornerstones of Western epic poetry presented with gilded edges and historical cartography.",
                "Robert Fagles’s celebrated translation of the wrath of Achilles and Odysseus’ ten-year voyage back to Ithaca.",
                "“Sing in me, Muse, and through me tell the story of that man skilled in all ways of contending...”",
                "Penguin Classics Deluxe", "Hardcover", false, true, false, "Aisle 1 · Shelf A", "890.00");

        // 5. Seed initial orders (matches INITIAL_ORDERS)
        Order ord1 = new Order();
        ord1.setId("ORD-9104");
        ord1.setInvoiceNumber("INV-2026-9104");
        ord1.setCustomer(elena);
        ord1.setCustomerRefId("CUST-8421");
        ord1.setCustomerName("Elena Vance");
        ord1.setCustomerEmail("elena.vance@reader.org");
        ord1.setSubtotal(new BigDecimal("1198.00"));
        ord1.setCreditsUsed(new BigDecimal("100.00"));
        ord1.setTax(new BigDecimal("60.00"));
        ord1.setTotal(new BigDecimal("1158.00"));
        ord1.setCreditsEarned(new BigDecimal("59.90"));
        ord1.setStatus("Completed");
        ord1.setHandledByRole("Customer Self-Checkout");
        ord1.setCreatedAtLabel("2026-09-21 · 14:32");
        ord1.setCreatedAt(LocalDateTime.now().minusDays(1));
        ord1.addItem(createOrderItem(b1, 1));
        ord1.addItem(createOrderItem(b2, 1));
        Payment p1 = new Payment();
        p1.setPaymentMethod(PaymentMethod.UPI);
        p1.setAmount(new BigDecimal("1158.00"));
        p1.setStatus(PaymentStatus.SUCCESS);
        p1.setTransactionReference("UPI-SEED9104");
        p1.setPaymentDetails("UPI ID: elena.v@okhdfcbank");
        ord1.attachPayment(p1);
        orderRepository.save(ord1);

        Order ord2 = new Order();
        ord2.setId("ORD-8872");
        ord2.setInvoiceNumber("INV-2026-8872");
        ord2.setCustomer(marcus);
        ord2.setCustomerRefId("CUST-7719");
        ord2.setCustomerName("Marcus Thornton");
        ord2.setCustomerEmail("m.thornton@univ.edu");
        ord2.setSubtotal(new BigDecimal("900.00"));
        ord2.setCreditsUsed(BigDecimal.ZERO);
        ord2.setTax(new BigDecimal("45.00"));
        ord2.setTotal(new BigDecimal("945.00"));
        ord2.setCreditsEarned(new BigDecimal("45.00"));
        ord2.setStatus("Completed");
        ord2.setHandledByRole("Shopkeeper POS Terminal");
        ord2.setHandledByEmployee(shopkeeper);
        ord2.setCreatedAtLabel("2026-09-20 · 11:15");
        ord2.setCreatedAt(LocalDateTime.now());
        ord2.addItem(createOrderItem(b6, 2));
        Payment p2 = new Payment();
        p2.setPaymentMethod(PaymentMethod.CARD);
        p2.setAmount(new BigDecimal("945.00"));
        p2.setStatus(PaymentStatus.SUCCESS);
        p2.setTransactionReference("CARD-SEED8872");
        p2.setPaymentDetails("RuPay card ending in 8812");
        ord2.attachPayment(p2);
        orderRepository.save(ord2);

        // 6. Seed Demands
        CustomerDemand d1 = new CustomerDemand();
        d1.setId("DMD-301");
        d1.setCustomerId("CUST-8421");
        d1.setCustomerName("Elena Vance");
        d1.setCustomerEmail("elena.vance@reader.org");
        d1.setCustomerPhone("+91 98301 23456");
        d1.setBookTitle("Cosmos: A Personal Voyage");
        d1.setBookAuthor("Carl Sagan");
        d1.setIsbn("978-0345539434");
        d1.setGenre("Science & Tech");
        d1.setNotes("Looking for the collector hardcover edition for anniversary gift.");
        d1.setUrgency("Urgent Priority");
        d1.setStatus("Order Placed with Vendor");
        d1.setCreatedAtLabel("2026-09-21");
        d1.setVendorPoNumber("PO-APEX-881");
        demandRepository.save(d1);

        CustomerDemand d2 = new CustomerDemand();
        d2.setId("DMD-302");
        d2.setCustomerId("CUST-3910");
        d2.setCustomerName("Dr. Aaron Patel");
        d2.setCustomerEmail("aaron.patel@biolab.org");
        d2.setCustomerPhone("+91 98312 88440");
        d2.setBookTitle("Gödel, Escher, Bach: An Eternal Golden Braid");
        d2.setBookAuthor("Douglas Hofstadter");
        d2.setIsbn("978-0465026562");
        d2.setGenre("Science & Tech");
        d2.setNotes("Need 2 copies for seminar syllabus reference.");
        d2.setUrgency("Standard");
        d2.setStatus("Pending Review");
        d2.setCreatedAtLabel("2026-09-22");
        demandRepository.save(d2);

        // 7. Seed Vendor Purchase Orders
        VendorOrder vo1 = new VendorOrder();
        vo1.setId("PO-2026-904");
        vo1.setOrderNumber("PO-2026-904");
        vo1.setPlacedByRole("Manager");
        vo1.setPlacedByName("Clara Oswald");
        vo1.setPlacedById("MGR-001");
        vo1.setVendorId("VND-501");
        vo1.setVendorCompany("Apex Literary & University Distributors (Kolkata & National)");
        vo1.setTotalQuantity(20);
        vo1.setTotalAmount(new BigDecimal("7550.00"));
        vo1.setStatus("Pending Confirmation");
        vo1.setPriority("Urgent Priority");
        vo1.setOrderDate("2026-09-23");
        vo1.setExpectedDeliveryDate("2026-09-26");
        vo1.setNotes("Klara stock has dropped to critical 2 units; Hofstadter copies requested for academic seminar demand.");
        vo1.setLinkedDemandId("DMD-302");
        vo1.addItem(createVoItem("book-3", "Klara and the Sun", "Kazuo Ishiguro", "978-0593318171", 15, "310.00", "4650.00"));
        vo1.addItem(createVoItem("book-7", "Gödel, Escher, Bach: An Eternal Golden Braid", "Douglas Hofstadter", "978-0465026562", 5, "580.00", "2900.00"));
        vendorOrderRepository.save(vo1);

        VendorOrder vo2 = new VendorOrder();
        vo2.setId("PO-2026-881");
        vo2.setOrderNumber("PO-2026-881");
        vo2.setPlacedByRole("Shopkeeper");
        vo2.setPlacedByName("Arthur Pendelton");
        vo2.setPlacedById("STF-102");
        vo2.setVendorId("VND-501");
        vo2.setVendorCompany("Apex Literary & University Distributors (Kolkata & National)");
        vo2.setTotalQuantity(15);
        vo2.setTotalAmount(new BigDecimal("7800.00"));
        vo2.setStatus("In Transit");
        vo2.setPriority("Urgent Priority");
        vo2.setOrderDate("2026-09-21");
        vo2.setConfirmedDate("2026-09-21");
        vo2.setDispatchDate("2026-09-22");
        vo2.setExpectedDeliveryDate("2026-09-24");
        vo2.setCarrier("Apex Freight Express");
        vo2.setTrackingNumber("TRK-APEX-992140");
        vo2.setNotes("Fulfills customer Elena Vance backlog demand DMD-301 and restocks Science aisle.");
        vo2.setVendorNotes("Verified hardcover print run dispatched via expedited transit route.");
        vo2.setLinkedDemandId("DMD-301");
        vo2.addItem(createVoItem("book-4", "Cosmos: A Personal Voyage", "Carl Sagan", "978-0345539434", 15, "520.00", "7800.00"));
        vendorOrderRepository.save(vo2);

        // 8. Seed Supply Shipments
        SupplyShipment shp1 = new SupplyShipment();
        shp1.setId("SHP-772");
        shp1.setVendorId("VND-501");
        shp1.setVendorCompany("Apex Literary & University Distributors (Kolkata & National)");
        shp1.setTotalWholesaleValue(new BigDecimal("10900.00"));
        shp1.setStatus("Arrived at Store");
        shp1.setTrackingNumber("TRK-APEX-992140");
        shp1.setDispatchDate("2026-09-22");
        shp1.setNotes("Priority batch answering customer backorders for Sagan and Ishiguro.");
        shp1.addItem(createShpItem("book-4", "Cosmos: A Personal Voyage", "978-0345539434", 15, "520.00"));
        shp1.addItem(createShpItem("book-3", "Klara and the Sun", "978-0593318171", 10, "310.00"));
        shipmentRepository.save(shp1);

        SupplyShipment shp2 = new SupplyShipment();
        shp2.setId("SHP-770");
        shp2.setVendorId("VND-501");
        shp2.setVendorCompany("Apex Literary & University Distributors (Kolkata & National)");
        shp2.setTotalWholesaleValue(new BigDecimal("7600.00"));
        shp2.setStatus("Accepted into Stock");
        shp2.setTrackingNumber("TRK-APEX-980112");
        shp2.setDispatchDate("2026-09-18");
        shp2.setReceivedDate("2026-09-19");
        shp2.setNotes("Standard replenishment batch for Kolkata stores.");
        shp2.addItem(createShpItem("book-1", "The Shadow of the Wind", "978-0143034902", 20, "380.00"));
        shipmentRepository.save(shp2);

        // 9. Seed Reviews
        reviewRepository.save(createReview("rev-1", "book-1", "The Shadow of the Wind", "CUST-8421", "Elena Vance", 5,
                "The atmosphere of this College Street bookstore and the edition quality is unmatched. Received my 5% membership credits immediately upon purchase!", "2 days ago"));
        reviewRepository.save(createReview("rev-2", "book-2", "Meditations: The Emperor’s Handbook", "CUST-6102", "Julian Meyer", 5,
                "Flawless translation and sturdy binding. The shopkeeper Arthur was kind enough to help me locate it in Aisle 4.", "4 days ago"));
        reviewRepository.save(createReview("rev-3", null, null, "CUST-8421", "Elena Vance", 5,
                "When Carl Sagan’s Cosmos was out of stock, I placed a customer demand and was amazed to see it routed to their College Street distributor the same afternoon!", "Yesterday"));

        log.info("Database seeding completed successfully. Default demo password for all accounts: Alexandria@123");
    }

    private Category saveCategory(String name, String desc) {
        return categoryRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> categoryRepository.save(new Category(name, desc)));
    }

    private Book createBook(String id, String title, String author, String isbn, String price, String origPrice,
                            Category cat, String cover, double rating, int revCount, int stock,
                            String desc, String synopsis, String excerpt, String publisher, String format,
                            boolean featured, boolean bestseller, boolean newRelease, String shelf, String cost) {
        Book b = new Book();
        b.setId(id);
        b.setTitle(title);
        b.setAuthor(author);
        b.setIsbn(isbn);
        b.setPrice(new BigDecimal(price));
        b.setOriginalPrice(new BigDecimal(origPrice));
        b.setCategory(cat);
        b.setCover(cover);
        b.setRating(rating);
        b.setReviewCount(revCount);
        b.setStock(stock);
        b.setLowStockThreshold(3);
        b.setDescription(desc);
        b.setSynopsis(synopsis);
        b.setSampleExcerpt(excerpt);
        b.setPublisher(publisher);
        b.setFormat(format);
        b.setFeatured(featured);
        b.setBestseller(bestseller);
        b.setNewRelease(newRelease);
        b.setShelfLocation(shelf);
        b.setSupplierCost(new BigDecimal(cost));
        return bookRepository.save(b);
    }

    private OrderItem createOrderItem(Book book, int qty) {
        OrderItem oi = new OrderItem();
        oi.setBook(book);
        oi.setTitle(book.getTitle());
        oi.setAuthor(book.getAuthor());
        oi.setIsbn(book.getIsbn());
        oi.setUnitPrice(book.getPrice());
        oi.setQuantity(qty);
        oi.setLineTotal(book.getPrice().multiply(BigDecimal.valueOf(qty)));
        return oi;
    }

    private VendorOrderItem createVoItem(String bookId, String title, String author, String isbn, int qty, String unit, String total) {
        VendorOrderItem i = new VendorOrderItem();
        i.setBookId(bookId);
        i.setTitle(title);
        i.setAuthor(author);
        i.setIsbn(isbn);
        i.setQuantity(qty);
        i.setUnitWholesalePrice(new BigDecimal(unit));
        i.setTotalPrice(new BigDecimal(total));
        return i;
    }

    private SupplyShipmentItem createShpItem(String bookId, String title, String isbn, int qty, String cost) {
        SupplyShipmentItem i = new SupplyShipmentItem();
        i.setBookId(bookId);
        i.setBookTitle(title);
        i.setIsbn(isbn);
        i.setQuantity(qty);
        i.setUnitWholesaleCost(new BigDecimal(cost));
        return i;
    }

    private Review createReview(String id, String bookId, String bookTitle, String custId, String custName,
                                int rating, String comment, String label) {
        Review r = new Review();
        r.setId(id);
        r.setBookId(bookId);
        r.setBookTitle(bookTitle);
        r.setCustomerId(custId);
        r.setCustomerName(custName);
        r.setRating(rating);
        r.setComment(comment);
        r.setCreatedAtLabel(label);
        r.setVerifiedPurchase(true);
        r.setCreatedAt(LocalDateTime.now());
        return r;
    }
}
