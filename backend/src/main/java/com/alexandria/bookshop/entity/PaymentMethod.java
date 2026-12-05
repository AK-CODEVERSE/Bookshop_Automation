package com.alexandria.bookshop.entity;

import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Supported payment channels mapped to frontend labels.
 */
public enum PaymentMethod {
    CARD("Card"),
    UPI("UPI/Digital Wallet"),
    CASH("Cash");

    private final String label;

    PaymentMethod(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    public static PaymentMethod fromString(String value) {
        if (value == null) return CASH;
        String normalized = value.trim().toUpperCase();
        if (normalized.contains("UPI") || normalized.contains("WALLET")) return UPI;
        if (normalized.contains("CARD")) return CARD;
        if (normalized.contains("CASH")) return CASH;
        throw new IllegalArgumentException("Unsupported payment method: " + value);
    }
}
