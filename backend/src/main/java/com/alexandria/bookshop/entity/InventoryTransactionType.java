package com.alexandria.bookshop.entity;

/**
 * Audit types for inventory movement tracking.
 */
public enum InventoryTransactionType {
    SALE,
    RESTOCK,
    CANCELLATION_RESTORE,
    MANUAL_ADJUSTMENT,
    SHIPMENT_INTAKE
}
