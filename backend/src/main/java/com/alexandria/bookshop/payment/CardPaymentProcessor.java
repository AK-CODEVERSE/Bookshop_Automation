package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.PaymentMethod;
import org.springframework.stereotype.Component;

@Component
public class CardPaymentProcessor extends AbstractPaymentProcessor {

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.CARD;
    }

    @Override
    protected String getReferencePrefix() {
        return "CARD";
    }

    @Override
    protected String validateAndFormatDetails(String paymentDetails) {
        if (paymentDetails == null || paymentDetails.isBlank()) {
            return "POS/Online Card Authorization";
        }
        return paymentDetails.trim();
    }
}
