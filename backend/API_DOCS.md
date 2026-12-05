# Alexandria Bookshop Automation System — REST API Documentation

Base URL (via Vite/Express proxy): `http://localhost:3000/api`  
Direct Spring Boot URL: `http://localhost:8081/api`  
Authentication: Bearer JWT (`Authorization: Bearer <token>`)

---

## 1. Authentication (`/api/auth`)

### `POST /api/auth/login`
Authenticate a Customer, Cashier (`shopkeeper`), Vendor (`vendor`), or Admin (`manager`) using BCrypt password verification.

**Request:**
```json
{
  "email": "elena.vance@reader.org",
  "password": "Alexandria@123"
}
```

**Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": "CUST-8421",
    "name": "Elena Vance",
    "email": "elena.vance@reader.org",
    "role": "customer",
    "authorityRole": "ROLE_CUSTOMER",
    "membershipCredits": 450.0
  }
}
```

### `POST /api/auth/signup`
Register a new Customer (awarded ₹250.00 welcome credits) or Staff/Vendor account.

### `POST /api/auth/demo-login`
Instant role login for seeded demo profiles (`customer`, `shopkeeper`, `vendor`, `manager`).
```json
{ "role": "manager" }
```

### `GET /api/auth/me` *(Authenticated)*
Returns the authenticated user's profile and current membership credits balance.

---

## 2. Book Catalog & Overloaded Search (`/api/books`)

### `GET /api/books`
Returns all books in the catalog with category, stock level, shelf location, and low-stock status.

### `GET /api/books/search?q=cosmos&category=Science+%26+Tech&inStockOnly=true`
Demonstrates method overloading in `BookService.searchBooks(...)` across general query, category filter, and stock filter.

### `GET /api/books/{id}/availability?quantity=2`
Demonstrates method overloading in `BookService.checkAvailability(...)`.

### `POST /api/books` *(ADMIN or CASHIER)*
Create a new book title and log initial `InventoryTransaction` if `stock > 0`.

**Request:**
```json
{
  "title": "Clean Architecture",
  "author": "Robert C. Martin",
  "isbn": "978-0134494166",
  "price": 799.00,
  "originalPrice": 999.00,
  "genre": "Science & Tech",
  "stock": 12,
  "shelfLocation": "Aisle 5 · Shelf D",
  "supplierCost": 450.00
}
```

### `PUT /api/books/{id}` *(ADMIN, CASHIER, or VENDOR)*
Update book details, pricing, wholesale cost, or stock.

### `PATCH /api/books/{id}/stock` *(ADMIN or CASHIER)*
Update physical stock count and record an `InventoryTransaction` audit row.

### `DELETE /api/books/{id}` *(ADMIN only)*
Delete a book from the catalog.

---

## 3. Inventory & Audit Trail (`/api/inventory`) *(ADMIN or CASHIER)*

- `GET /api/inventory/low-stock` — Books at or below `lowStockThreshold`.
- `GET /api/inventory/transactions` — Complete stock audit trail (`SALE`, `RESTOCK`, `CANCELLATION_RESTORE`, `MANUAL_ADJUSTMENT`, `SHIPMENT_INTAKE`).
- `GET /api/inventory/books/{bookId}/transactions` — Per-title inventory audit log.

---

## 4. Customer Management (`/api/customers`)

- `GET /api/customers` *(ADMIN, CASHIER)* — List all registered customers.
- `GET /api/customers/search?q=Elena` *(ADMIN, CASHIER)* — Search customers by ID, name, email, or phone.
- `GET /api/customers/{id}` — Retrieve customer profile & credits.
- `GET /api/customers/{id}/orders` — Display customer purchase history.
- `POST /api/customers` *(ADMIN, CASHIER)* — Register a customer.
- `PUT /api/customers/{id}` — Update customer profile.
- `DELETE /api/customers/{id}` *(ADMIN only)* — Delete customer account.

---

## 5. Employee Management (`/api/employees`) *(ADMIN only)*

- `GET /api/employees` — List all `Admin`, `Cashier`, and `VendorPartner` employees with polymorphic permissions.
- `POST /api/employees` — Create a new employee (`ADMIN`, `CASHIER`, or `VENDOR`).
- `DELETE /api/employees/{id}` — Deactivate employee account.

---

## 6. Billing, Orders & Payments (`/api/orders`, `/api/payments`)

### `POST /api/orders` *(Transactional)*
Atomically:
1. Verifies stock availability (throws `409 Conflict` if insufficient).
2. Deducts stock & logs `InventoryTransaction(SALE)`.
3. Redeems requested membership credits & accrues 5% cashback credits.
4. Processes payment polymorphically via `CashPaymentProcessor`, `UpiPaymentProcessor`, or `CardPaymentProcessor`.
5. Generates unique invoice number (`INV-2026-XXXX`).

**Request:**
```json
{
  "customerId": "CUST-8421",
  "customerName": "Elena Vance",
  "customerEmail": "elena.vance@reader.org",
  "items": [
    { "bookId": "book-1", "quantity": 1 }
  ],
  "creditsUsed": 50.00,
  "paymentMethod": "UPI/Digital Wallet",
  "paymentDetails": "UPI ID: elena.v@okhdfcbank",
  "handledByRole": "Customer Self-Checkout"
}
```

### `PUT /api/orders/{id}/cancel` *(Transactional)*
Cancels order, restores stock quantities (`CANCELLATION_RESTORE`), reverses earned/used membership credits, and refunds payment (`PaymentStatus.REFUNDED`).

### `GET /api/orders/{id}` & `GET /api/payments/order/{orderId}`
Retrieve order/invoice and associated payment transaction reference.

---

## 7. Procurement & Reviews (`/api/demands`, `/api/vendor-orders`, `/api/shipments`, `/api/reviews`)

- `GET / POST /api/demands` & `PUT /api/demands/{id}/status`
- `GET / POST /api/vendor-orders` & `PUT /api/vendor-orders/{id}/status`
- `GET / POST /api/shipments` & `POST /api/shipments/{id}/accept` *(atomically increments book stock, logs `SHIPMENT_INTAKE`, and updates matching customer demands)*
- `GET / POST /api/reviews`

---

## 8. Analytical Reports (`/api/reports`) *(ADMIN or CASHIER)*

- `GET /api/reports/daily-sales?date=2026-11-16`
- `GET /api/reports/monthly-sales?month=2026-11`
- `GET /api/reports/inventory`
- `GET /api/reports/best-selling-books?limit=10`
- `GET /api/reports/low-stock`
- `GET /api/reports/summary`
