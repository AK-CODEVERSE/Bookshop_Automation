# Alexandria Books & Commerce — Java Spring Boot + MySQL Backend

## Architecture Overview

```
React SPA (Vite + TypeScript, Port 3000)
   │  src/api/client.ts + StoreContext.tsx (JWT Bearer Auth)
   ▼
Express Dev/Prod Gateway (server.ts, Port 3000)
   │  Proxies /api/* ──► Spring Boot REST API (Port 8081)
   ▼
┌──────────────────────────────────────────────────────────┐
│ Security Layer (Spring Security + JWT + BCrypt)          │
├──────────────────────────────────────────────────────────┤
│ Controller Layer (@RestController + @Valid DTOs)         │
├──────────────────────────────────────────────────────────┤
│ Service Layer (@Transactional + Payment/Report OOP)      │
├──────────────────────────────────────────────────────────┤
│ Repository Layer (Spring Data JPA / Hibernate)           │
├──────────────────────────────────────────────────────────┤
│ MySQL / MariaDB Database (alexandria_bookshop)           │
└──────────────────────────────────────────────────────────┘
```

## Object-Oriented Design Highlights

1. **Encapsulation**: Domain entities (`Book`, `Customer`, `Employee`, `Order`, `Payment`) keep attributes `private` and enforce invariants via `Book.deductStock()`, `Book.addStock()`, `Customer.redeemCredits()`, `Customer.addCredits()`, and validated setters.
2. **Inheritance**: `abstract Employee` (`@Inheritance(strategy = InheritanceType.SINGLE_TABLE)`) is extended by `Admin`, `Cashier`, and `VendorPartner`.
3. **Abstraction & Interfaces**: `PaymentProcessor` interface + `AbstractPaymentProcessor` abstract base class; `ReportGenerator<T, P>` generic interface; `abstract Employee` class.
4. **Polymorphism & Method Overriding**: `Admin`, `Cashier`, and `VendorPartner` override `getRoleCode()`, `getAccessLevel()`, `canManageCatalogAndDeleteBooks()`, `canViewFinancialReports()`, `getMaxDiscountPercent()`, and `getOperationalSummary()`. `CashPaymentProcessor`, `UpiPaymentProcessor`, and `CardPaymentProcessor` override `AbstractPaymentProcessor` hooks and are resolved dynamically via `PaymentProcessorFactory`.
5. **Method Overloading**: `BookService.searchBooks(...)` (3 overloads) and `BookService.checkAvailability(...)` (2 overloads).
6. **Composition & Association**: `Order` owns `OrderItem`s (`CascadeType.ALL, orphanRemoval = true`) and associates 1:1 with `Payment` and N:1 with `Customer`/`Employee`.

## Database Configuration

- Host: `127.0.0.1:3306`
- Database: `alexandria_bookshop`
- Credentials: `alexandria_user` / `Alexandria@2026`
- Schema SQL: `backend/database/schema.sql` (Hibernate `ddl-auto=update` keeps tables synchronized automatically).

## Default Seeded Accounts (Password: `Alexandria@123`)

| Role | ID | Email | Frontend Portal |
|---|---|---|---|
| Admin (`ROLE_ADMIN`) | `MGR-001` | `clara.oswald@alexandriabooks.com` | Manager |
| Cashier (`ROLE_CASHIER`) | `STF-102` | `arthur.p@alexandriabooks.com` | Shopkeeper |
| Vendor (`ROLE_VENDOR`) | `VND-501` | `m.sterling@apexpublishers.com` | Vendor |
| Customer (`ROLE_CUSTOMER`) | `CUST-8421` | `elena.vance@reader.org` | Customer |
| Customer (`ROLE_CUSTOMER`) | `CUST-7719` | `m.thornton@univ.edu` | Customer |

## Build & Run Commands

```bash
# 1. Build and run backend tests
mvn -f backend/pom.xml clean test package

# 2. Run Spring Boot backend directly
java -jar backend/target/bookshop-backend-1.0.0.jar

# 3. Run full-stack integrated preview (auto-starts MariaDB + Spring Boot + Vite on port 3000)
npm run dev
```
