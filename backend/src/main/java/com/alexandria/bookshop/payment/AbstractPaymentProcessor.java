package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.Order;
import com.alexandria.bookshop.entity.Payment;
import com.alexandria.bookshop.entity.PaymentStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * AbstractPaymentProcessor encapsulates shared payment validation, reference generation,
 * and refund mechanics while delegating channel-specific authorization to subclasses.
 */
public abstract class AbstractPaymentProcessor implements PaymentProcessor {

    protected final Logger log = LoggerFactory.getLogger(getClass());

    @Override
    public Payment processPayment(Order order, String paymentDetails) {
        validateAmount(order.getTotal());
        String normalizedDetails = validateAndFormatDetails(paymentDetails);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(getSupportedMethod());
        payment.setAmount(order.getTotal());
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setTransactionReference(generateTransactionReference());
        payment.setPaymentDetails(normalizedDetails);
        payment.setProcessedAt(LocalDateTime.now());

        log.info("Processed {} payment [ref={}] for order [{}] amount ₹{}",
                getSupportedMethod().getLabel(), payment.getTransactionReference(),
                order.getId(), order.getTotal());

        return payment;
    }

    @Override
    public Payment refundPayment(Payment payment, String reason) {
        if (payment == null) {
            throw new IllegalArgumentException("Payment record not found for refund");
        }
        payment.setStatus(PaymentStatus.REFUNDED);
        String existing = payment.getPaymentDetails() != null ? payment.getPaymentDetails() : "";
        payment.setPaymentDetails(existing + " | Refunded: " + reason);
        log.info("Refunded {} payment [ref={}] amount ₹{}",
                getSupportedMethod().getLabel(), payment.getTransactionReference(), payment.getAmount());
        return payment;
    }

    protected void validateAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Payment amount cannot be negative");
        }
    }

    protected String generateTransactionReference() {
        return getReferencePrefix() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    protected abstract String getReferencePrefix();
    protected abstract String validateAndFormatDetails(String paymentDetails);
}
