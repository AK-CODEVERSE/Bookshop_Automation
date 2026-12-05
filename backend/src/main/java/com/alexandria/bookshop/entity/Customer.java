package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Customer entity representing a registered Alexandria patron.
 * Maintains membership credits balance and One-to-Many association with Orders.
 */
@Entity
@Table(name = "customers", indexes = {
    @Index(name = "idx_customers_email", columnList = "email")
})
public class Customer {

    @Id
    @Column(length = 64)
    private String id;

    @NotBlank(message = "Customer name is required")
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

    @Column(length = 300)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(name = "zip_code", length = 20)
    private String zipCode;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "favorite_genres", length = 500)
    private String favoriteGenres;

    @Column(name = "reading_goal")
    private Integer readingGoal = 25;

    @Column(name = "membership_credits", nullable = false, precision = 10, scale = 2)
    private BigDecimal membershipCredits = BigDecimal.ZERO;

    @Column(name = "joined_date", length = 64)
    private String joinedDate;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "customer", fetch = FetchType.LAZY)
    private List<Order> orders = new ArrayList<>();

    public Customer() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    /**
     * Controlled credit redemption with balance verification.
     */
    public void redeemCredits(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }
        if (this.membershipCredits.compareTo(amount) < 0) {
            throw new IllegalStateException("Insufficient membership credits balance");
        }
        this.membershipCredits = this.membershipCredits.subtract(amount);
    }

    /**
     * Controlled credit accrual.
     */
    public void addCredits(BigDecimal amount) {
        if (amount != null && amount.compareTo(BigDecimal.ZERO) > 0) {
            this.membershipCredits = this.membershipCredits.add(amount);
        }
    }

    // Getters and Setters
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

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getZipCode() { return zipCode; }
    public void setZipCode(String zipCode) { this.zipCode = zipCode; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getFavoriteGenres() { return favoriteGenres; }
    public void setFavoriteGenres(String favoriteGenres) { this.favoriteGenres = favoriteGenres; }

    public Integer getReadingGoal() { return readingGoal; }
    public void setReadingGoal(Integer readingGoal) { this.readingGoal = readingGoal; }

    public BigDecimal getMembershipCredits() { return membershipCredits; }
    public void setMembershipCredits(BigDecimal membershipCredits) {
        this.membershipCredits = membershipCredits != null && membershipCredits.compareTo(BigDecimal.ZERO) >= 0
                ? membershipCredits : BigDecimal.ZERO;
    }

    public String getJoinedDate() { return joinedDate; }
    public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<Order> getOrders() { return orders; }
    public void setOrders(List<Order> orders) { this.orders = orders; }
}
