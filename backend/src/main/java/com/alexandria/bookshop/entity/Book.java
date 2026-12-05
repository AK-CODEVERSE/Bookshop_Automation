package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Represents a physical book title in the Alexandria inventory.
 * Demonstrates encapsulation with validated stock and pricing modifiers.
 */
@Entity
@Table(name = "books", indexes = {
    @Index(name = "idx_books_title", columnList = "title"),
    @Index(name = "idx_books_author", columnList = "author"),
    @Index(name = "idx_books_stock", columnList = "stock")
})
public class Book {

    @Id
    @Column(length = 64)
    private String id;

    @NotBlank(message = "Book title is required")
    @Column(nullable = false, length = 255)
    private String title;

    @NotBlank(message = "Author name is required")
    @Column(nullable = false, length = 255)
    private String author;

    @NotBlank(message = "ISBN is required")
    @Column(nullable = false, unique = true, length = 32)
    private String isbn;

    @NotNull(message = "Retail price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "original_price", precision = 10, scale = 2)
    private BigDecimal originalPrice;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(length = 500)
    private String cover;

    @Column(nullable = false)
    private double rating = 5.0;

    @Column(name = "review_count", nullable = false)
    private int reviewCount = 0;

    @Min(value = 0, message = "Stock cannot be negative")
    @Column(nullable = false)
    private int stock = 0;

    @Column(name = "low_stock_threshold", nullable = false)
    private int lowStockThreshold = 3;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String synopsis;

    @Column(name = "sample_excerpt", columnDefinition = "TEXT")
    private String sampleExcerpt;

    @Column(length = 255)
    private String publisher;

    @Column(nullable = false, length = 64)
    private String format = "Hardcover";

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean bestseller = false;

    @Column(name = "new_release", nullable = false)
    private boolean newRelease = false;

    @NotBlank(message = "Shelf location is required")
    @Column(name = "shelf_location", nullable = false, length = 120)
    private String shelfLocation;

    @NotNull(message = "Supplier wholesale cost is required")
    @DecimalMin(value = "0.0", message = "Supplier cost cannot be negative")
    @Column(name = "supplier_cost", nullable = false, precision = 10, scale = 2)
    private BigDecimal supplierCost;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Book() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Controlled stock deduction enforcing domain invariants.
     */
    public void deductStock(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity to deduct must be positive");
        }
        if (this.stock < quantity) {
            throw new IllegalStateException(
                "Insufficient stock for '" + this.title + "'. Available: " + this.stock + ", Requested: " + quantity
            );
        }
        this.stock -= quantity;
    }

    /**
     * Controlled stock replenishment.
     */
    public void addStock(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity to add must be positive");
        }
        this.stock += quantity;
    }

    public boolean isLowStock() {
        return this.stock > 0 && this.stock <= this.lowStockThreshold;
    }

    public boolean isAvailable(int requiredQuantity) {
        return requiredQuantity > 0 && this.stock >= requiredQuantity;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) {
        if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Retail price must be positive");
        }
        this.price = price;
    }

    public BigDecimal getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(BigDecimal originalPrice) { this.originalPrice = originalPrice; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public String getCover() { return cover; }
    public void setCover(String cover) { this.cover = cover; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = Math.max(0.0, Math.min(5.0, rating)); }

    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = Math.max(0, reviewCount); }

    public int getStock() { return stock; }
    public void setStock(int stock) {
        if (stock < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }
        this.stock = stock;
    }

    public int getLowStockThreshold() { return lowStockThreshold; }
    public void setLowStockThreshold(int lowStockThreshold) { this.lowStockThreshold = Math.max(1, lowStockThreshold); }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getSynopsis() { return synopsis; }
    public void setSynopsis(String synopsis) { this.synopsis = synopsis; }

    public String getSampleExcerpt() { return sampleExcerpt; }
    public void setSampleExcerpt(String sampleExcerpt) { this.sampleExcerpt = sampleExcerpt; }

    public String getPublisher() { return publisher; }
    public void setPublisher(String publisher) { this.publisher = publisher; }

    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public boolean isBestseller() { return bestseller; }
    public void setBestseller(boolean bestseller) { this.bestseller = bestseller; }

    public boolean isNewRelease() { return newRelease; }
    public void setNewRelease(boolean newRelease) { this.newRelease = newRelease; }

    public String getShelfLocation() { return shelfLocation; }
    public void setShelfLocation(String shelfLocation) { this.shelfLocation = shelfLocation; }

    public BigDecimal getSupplierCost() { return supplierCost; }
    public void setSupplierCost(BigDecimal supplierCost) {
        if (supplierCost == null || supplierCost.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Supplier cost cannot be negative");
        }
        this.supplierCost = supplierCost;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
