package com.alexandria.bookshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class ManagementDtos {

    public static class CustomerCreateRequest {
        @NotBlank(message = "Customer name is required")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        private String password;
        private String phone;
        private String address;
        private String city;
        private String zipCode;
        private String bio;
        private List<String> favoriteGenres;
        private Integer readingGoal;
        private Double initialCredits;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getZipCode() { return zipCode; }
        public void setZipCode(String zipCode) { this.zipCode = zipCode; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public List<String> getFavoriteGenres() { return favoriteGenres; }
        public void setFavoriteGenres(List<String> favoriteGenres) { this.favoriteGenres = favoriteGenres; }
        public Integer getReadingGoal() { return readingGoal; }
        public void setReadingGoal(Integer readingGoal) { this.readingGoal = readingGoal; }
        public Double getInitialCredits() { return initialCredits; }
        public void setInitialCredits(Double initialCredits) { this.initialCredits = initialCredits; }
    }

    public static class CustomerUpdateRequest {
        private String name;
        private String phone;
        private String address;
        private String city;
        private String zipCode;
        private String bio;
        private String avatar;
        private List<String> favoriteGenres;
        private Integer readingGoal;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getZipCode() { return zipCode; }
        public void setZipCode(String zipCode) { this.zipCode = zipCode; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public List<String> getFavoriteGenres() { return favoriteGenres; }
        public void setFavoriteGenres(List<String> favoriteGenres) { this.favoriteGenres = favoriteGenres; }
        public Integer getReadingGoal() { return readingGoal; }
        public void setReadingGoal(Integer readingGoal) { this.readingGoal = readingGoal; }
    }

    public static class EmployeeCreateRequest {
        @NotBlank(message = "Employee name is required")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        @NotBlank(message = "Role is required (ADMIN, CASHIER, VENDOR)")
        private String role;

        private String phone;
        private String staffTitle;
        private String vendorCompany;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getStaffTitle() { return staffTitle; }
        public void setStaffTitle(String staffTitle) { this.staffTitle = staffTitle; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
    }

    public static class EmployeeResponse {
        private String id;
        private String name;
        private String email;
        private String roleCode;
        private String frontendRole;
        private int accessLevel;
        private boolean canManageCatalogAndDeleteBooks;
        private boolean canViewFinancialReports;
        private double maxDiscountPercent;
        private String operationalSummary;
        private String phone;
        private String staffTitle;
        private String vendorCompany;
        private String joinedDate;
        private String avatar;
        private boolean active;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getRoleCode() { return roleCode; }
        public void setRoleCode(String roleCode) { this.roleCode = roleCode; }
        public String getFrontendRole() { return frontendRole; }
        public void setFrontendRole(String frontendRole) { this.frontendRole = frontendRole; }
        public int getAccessLevel() { return accessLevel; }
        public void setAccessLevel(int accessLevel) { this.accessLevel = accessLevel; }
        public boolean isCanManageCatalogAndDeleteBooks() { return canManageCatalogAndDeleteBooks; }
        public void setCanManageCatalogAndDeleteBooks(boolean canManageCatalogAndDeleteBooks) { this.canManageCatalogAndDeleteBooks = canManageCatalogAndDeleteBooks; }
        public boolean isCanViewFinancialReports() { return canViewFinancialReports; }
        public void setCanViewFinancialReports(boolean canViewFinancialReports) { this.canViewFinancialReports = canViewFinancialReports; }
        public double getMaxDiscountPercent() { return maxDiscountPercent; }
        public void setMaxDiscountPercent(double maxDiscountPercent) { this.maxDiscountPercent = maxDiscountPercent; }
        public String getOperationalSummary() { return operationalSummary; }
        public void setOperationalSummary(String operationalSummary) { this.operationalSummary = operationalSummary; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getStaffTitle() { return staffTitle; }
        public void setStaffTitle(String staffTitle) { this.staffTitle = staffTitle; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
        public String getJoinedDate() { return joinedDate; }
        public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class InventoryTransactionDto {
        private Long id;
        private String bookId;
        private String bookTitle;
        private String transactionType;
        private int quantityDelta;
        private int previousStock;
        private int newStock;
        private String referenceId;
        private String notes;
        private String performedBy;
        private String createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getBookTitle() { return bookTitle; }
        public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
        public String getTransactionType() { return transactionType; }
        public void setTransactionType(String transactionType) { this.transactionType = transactionType; }
        public int getQuantityDelta() { return quantityDelta; }
        public void setQuantityDelta(int quantityDelta) { this.quantityDelta = quantityDelta; }
        public int getPreviousStock() { return previousStock; }
        public void setPreviousStock(int previousStock) { this.previousStock = previousStock; }
        public int getNewStock() { return newStock; }
        public void setNewStock(int newStock) { this.newStock = newStock; }
        public String getReferenceId() { return referenceId; }
        public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getPerformedBy() { return performedBy; }
        public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    }
}
