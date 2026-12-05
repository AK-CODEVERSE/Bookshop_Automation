package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

/**
 * Abstract base entity representing store personnel and partner operators.
 * Demonstrates Abstraction and Inheritance via JPA SINGLE_TABLE mapping,
 * extended by Admin, Cashier, and VendorPartner.
 */
@Entity
@Table(name = "employees", indexes = {
    @Index(name = "idx_employees_email", columnList = "email"),
    @Index(name = "idx_employees_role", columnList = "employee_role")
})
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "employee_role", discriminatorType = DiscriminatorType.STRING, length = 32)
public abstract class Employee {

    @Id
    @Column(length = 64)
    private String id;

    @NotBlank(message = "Employee name is required")
    @Column(nullable = false, length = 150)
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(length = 500)
    private String avatar;

    @Column(length = 40)
    private String phone;

    @Column(name = "staff_title", length = 150)
    private String staffTitle;

    @Column(name = "vendor_company", length = 255)
    private String vendorCompany;

    @Column(name = "joined_date", length = 64)
    private String joinedDate;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Employee() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // Abstract / polymorphic role behaviors overridden by subclasses
    public abstract String getRoleCode();
    public abstract String getFrontendRole();
    public abstract int getAccessLevel();
    public abstract boolean canManageCatalogAndDeleteBooks();
    public abstract boolean canViewFinancialReports();
    public abstract String getOperationalSummary();

    public double getMaxDiscountPercent() {
        return 5.0;
    }

    // Encapsulated Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email != null ? email.trim().toLowerCase() : null; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getStaffTitle() { return staffTitle; }
    public void setStaffTitle(String staffTitle) { this.staffTitle = staffTitle; }

    public String getVendorCompany() { return vendorCompany; }
    public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }

    public String getJoinedDate() { return joinedDate; }
    public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
