package com.alexandria.bookshop.entity;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * VendorPartner employee specialization representing authorized book distributors/suppliers.
 */
@Entity
@DiscriminatorValue("VENDOR")
public class VendorPartner extends Employee {

    public VendorPartner() {
        super();
    }

    @Override
    public String getRoleCode() {
        return "VENDOR";
    }

    @Override
    public String getFrontendRole() {
        return "vendor";
    }

    @Override
    public int getAccessLevel() {
        return 30;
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
    public String getOperationalSummary() {
        return "B2B wholesale fulfillment: confirm purchase orders, dispatch consignments, and update delivery status.";
    }
}
