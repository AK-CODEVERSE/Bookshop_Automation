package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.PaymentMethod;
import org.springframework.stereotype.Component;

@Component
public class CashPaymentProcessor extends AbstractPaymentProcessor {

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.CASH;
    }

    @Override
    protected String getReferencePrefix() {
        return "CASH";
    }

    @Override
    protected String validateAndFormatDetails(String paymentDetails) {
        if (paymentDetails == null || paymentDetails.isBlank()) {
            return "Cash On Counter / Store Register";
        }
        return paymentDetails.trim();
    }
}
