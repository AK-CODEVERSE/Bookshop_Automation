package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.Order;
import com.alexandria.bookshop.entity.Payment;
import com.alexandria.bookshop.entity.PaymentMethod;

/**
 * PaymentProcessor interface defining the contract for polymorphic payment handling.
 */
public interface PaymentProcessor {
    PaymentMethod getSupportedMethod();
    Payment processPayment(Order order, String paymentDetails);
    Payment refundPayment(Payment payment, String reason);
}
