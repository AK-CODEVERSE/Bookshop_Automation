package com.alexandria.bookshop.entity;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Admin (Manager / Operations Director) employee specialization.
 * Overrides Employee methods with elevated store-wide privileges.
 */
@Entity
@DiscriminatorValue("ADMIN")
public class Admin extends Employee {

    public Admin() {
        super();
    }

    @Override
    public String getRoleCode() {
        return "ADMIN";
    }

    @Override
    public String getFrontendRole() {
        return "manager";
    }

    @Override
    public int getAccessLevel() {
        return 100;
    }

    @Override
    public boolean canManageCatalogAndDeleteBooks() {
        return true;
    }

    @Override
    public boolean canViewFinancialReports() {
        return true;
    }

    @Override
    public double getMaxDiscountPercent() {
        return 25.0;
    }

    @Override
    public String getOperationalSummary() {
        return "Full administrative authority: catalog governance, employee management, procurement POs, and executive reports.";
    }
}
