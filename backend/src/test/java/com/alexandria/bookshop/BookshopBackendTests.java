package com.alexandria.bookshop;

import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.payment.CardPaymentProcessor;
import com.alexandria.bookshop.payment.CashPaymentProcessor;
import com.alexandria.bookshop.payment.PaymentProcessorFactory;
import com.alexandria.bookshop.payment.UpiPaymentProcessor;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class BookshopBackendTests {

    @Test
    void testEmployeePolymorphismAndPermissions() {
        Employee admin = new Admin();
        Employee cashier = new Cashier();
        Employee vendor = new VendorPartner();

        assertEquals("ADMIN", admin.getRoleCode());
        assertTrue(admin.canManageCatalogAndDeleteBooks());
        assertTrue(admin.canViewFinancialReports());
        assertEquals(25.0, admin.getMaxDiscountPercent());

        assertEquals("CASHIER", cashier.getRoleCode());
        assertFalse(cashier.canManageCatalogAndDeleteBooks());
        assertFalse(cashier.canViewFinancialReports());
        assertEquals(10.0, cashier.getMaxDiscountPercent());

        assertEquals("VENDOR", vendor.getRoleCode());
        assertEquals(30, vendor.getAccessLevel());
    }

    @Test
    void testBookEncapsulationAndStockGuards() {
        Book book = new Book();
        book.setTitle("Clean Architecture");
        book.setPrice(new BigDecimal("599.00"));
        book.setSupplierCost(new BigDecimal("350.00"));
        book.setStock(5);

        assertTrue(book.isAvailable(3));
        book.deductStock(3);
        assertEquals(2, book.getStock());
        assertTrue(book.isLowStock());

        assertThrows(IllegalStateException.class, () -> book.deductStock(4));
        book.addStock(5);
        assertEquals(7, book.getStock());
    }

    @Test
    void testPaymentProcessorPolymorphism() {
        PaymentProcessorFactory factory = new PaymentProcessorFactory(List.of(
                new CashPaymentProcessor(),
                new UpiPaymentProcessor(),
                new CardPaymentProcessor()
        ));

        Order order = new Order();
        order.setId("ORD-TEST");
        order.setTotal(new BigDecimal("699.00"));

        Payment upiPayment = factory.getProcessor(PaymentMethod.UPI).processPayment(order, "reader@okhdfc");
        assertEquals(PaymentStatus.SUCCESS, upiPayment.getStatus());
        assertTrue(upiPayment.getTransactionReference().startsWith("UPI-"));

        Payment cashPayment = factory.getProcessor(PaymentMethod.CASH).processPayment(order, null);
        assertEquals(PaymentMethod.CASH, cashPayment.getPaymentMethod());
        assertTrue(cashPayment.getTransactionReference().startsWith("CASH-"));
    }
}
