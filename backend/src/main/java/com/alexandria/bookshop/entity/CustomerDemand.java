package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_demands")
public class CustomerDemand {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(name = "customer_name", nullable = false, length = 150)
    private String customerName;

    @Column(name = "customer_email", nullable = false, length = 180)
    private String customerEmail;

    @Column(name = "customer_phone", length = 40)
    private String customerPhone;

    @Column(name = "book_title", nullable = false, length = 255)
    private String bookTitle;

    @Column(name = "book_author", nullable = false, length = 255)
    private String bookAuthor;

    @Column(length = 32)
    private String isbn;

    @Column(length = 80)
    private String genre;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false, length = 40)
    private String urgency = "Standard";

    @Column(nullable = false, length = 64)
    private String status = "Pending Review";

    @Column(name = "vendor_po_number", length = 64)
    private String vendorPoNumber;

    @Column(name = "created_at_label", length = 64)
    private String createdAtLabel;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public CustomerDemand() {}

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public String getBookTitle() { return bookTitle; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }

    public String getBookAuthor() { return bookAuthor; }
    public void setBookAuthor(String bookAuthor) { this.bookAuthor = bookAuthor; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getUrgency() { return urgency; }
    public void setUrgency(String urgency) { this.urgency = urgency; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getVendorPoNumber() { return vendorPoNumber; }
    public void setVendorPoNumber(String vendorPoNumber) { this.vendorPoNumber = vendorPoNumber; }

    public String getCreatedAtLabel() { return createdAtLabel; }
    public void setCreatedAtLabel(String createdAtLabel) { this.createdAtLabel = createdAtLabel; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
