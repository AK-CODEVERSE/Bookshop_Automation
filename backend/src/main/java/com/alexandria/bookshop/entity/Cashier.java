package com.alexandria.bookshop.entity;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Cashier (Shopkeeper / Front-Desk POS Registrar) employee specialization.
 * Overrides Employee methods for POS billing and shipment intake permissions.
 */
@Entity
@DiscriminatorValue("CASHIER")
public class Cashier extends Employee {

    public Cashier() {
        super();
    }

    @Override
    public String getRoleCode() {
        return "CASHIER";
    }

    @Override
    public String getFrontendRole() {
        return "shopkeeper";
    }

    @Override
    public int getAccessLevel() {
        return 50;
    }

    @Override
    public boolean canManageCatalogAndDeleteBooks() {
        return false;
    }

    @Override
    public boolean canViewFinancialReports() {
        return false;
    }

    @Override
    public double getMaxDiscountPercent() {
        return 10.0;
    }

    @Override
    public String getOperationalSummary() {
        return "POS terminal billing, customer credit redemption, shelf lookup, and physical shipment intake.";
    }
}
