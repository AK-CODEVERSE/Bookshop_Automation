package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.PaymentMethod;
import com.alexandria.bookshop.exception.BadRequestException;
import org.springframework.stereotype.Component;

@Component
public class UpiPaymentProcessor extends AbstractPaymentProcessor {

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.UPI;
    }

    @Override
    protected String getReferencePrefix() {
        return "UPI";
    }

    @Override
    protected String validateAndFormatDetails(String paymentDetails) {
        if (paymentDetails == null || paymentDetails.isBlank()) {
            return "Verified Instant UPI Transfer";
        }
        String trimmed = paymentDetails.trim();
        if (trimmed.contains("@") && trimmed.length() < 4) {
            throw new BadRequestException("Invalid UPI VPA identifier");
        }
        return trimmed;
    }
}
