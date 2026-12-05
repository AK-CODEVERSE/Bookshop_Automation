package com.alexandria.bookshop.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class BookDtos {

    public static class BookRequest {
        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Author is required")
        private String author;

        @NotBlank(message = "ISBN is required")
        private String isbn;

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than zero")
        private BigDecimal price;

        private BigDecimal originalPrice;

        @NotBlank(message = "Genre/Category is required")
        private String genre;

        private String cover;

        @Min(value = 0, message = "Stock cannot be negative")
        private int stock = 0;

        private Integer lowStockThreshold = 3;
        private String description;
        private String synopsis;
        private String sampleExcerpt;
        private String publisher;
        private String format = "Hardcover";
        private boolean featured = false;
        private boolean bestseller = false;
        private boolean newRelease = false;

        @NotBlank(message = "Shelf location is required")
        private String shelfLocation;

        @NotNull(message = "Supplier cost is required")
        @DecimalMin(value = "0.0", message = "Supplier cost cannot be negative")
        private BigDecimal supplierCost;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
        public String getIsbn() { return isbn; }
        public void setIsbn(String isbn) { this.isbn = isbn; }
        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
        public BigDecimal getOriginalPrice() { return originalPrice; }
        public void setOriginalPrice(BigDecimal originalPrice) { this.originalPrice = originalPrice; }
        public String getGenre() { return genre; }
        public void setGenre(String genre) { this.genre = genre; }
        public String getCover() { return cover; }
        public void setCover(String cover) { this.cover = cover; }
        public int getStock() { return stock; }
        public void setStock(int stock) { this.stock = stock; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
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
        public void setSupplierCost(BigDecimal supplierCost) { this.supplierCost = supplierCost; }
    }

    public static class BookResponse {
        private String id;
        private String title;
        private String author;
        private String isbn;
        private double price;
        private Double originalPrice;
        private String genre;
        private String cover;
        private double rating;
        private int reviewCount;
        private int stock;
        private int lowStockThreshold;
        private boolean lowStock;
        private String description;
        private String synopsis;
        private String sampleExcerpt;
        private String publisher;
        private String format;
        private boolean featured;
        private boolean bestseller;
        private boolean newRelease;
        private String shelfLocation;
        private double supplierCost;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
        public String getIsbn() { return isbn; }
        public void setIsbn(String isbn) { this.isbn = isbn; }
        public double getPrice() { return price; }
        public void setPrice(double price) { this.price = price; }
        public Double getOriginalPrice() { return originalPrice; }
        public void setOriginalPrice(Double originalPrice) { this.originalPrice = originalPrice; }
        public String getGenre() { return genre; }
        public void setGenre(String genre) { this.genre = genre; }
        public String getCover() { return cover; }
        public void setCover(String cover) { this.cover = cover; }
        public double getRating() { return rating; }
        public void setRating(double rating) { this.rating = rating; }
        public int getReviewCount() { return reviewCount; }
        public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }
        public int getStock() { return stock; }
        public void setStock(int stock) { this.stock = stock; }
        public int getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(int lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public boolean isLowStock() { return lowStock; }
        public void setLowStock(boolean lowStock) { this.lowStock = lowStock; }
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
        public double getSupplierCost() { return supplierCost; }
        public void setSupplierCost(double supplierCost) { this.supplierCost = supplierCost; }
    }

    public static class StockUpdateRequest {
        @Min(value = 0, message = "Stock quantity cannot be negative")
        private int stock;
        private String notes;

        public int getStock() { return stock; }
        public void setStock(int stock) { this.stock = stock; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class AvailabilityResponse {
        private String bookId;
        private String title;
        private int availableStock;
        private int requestedQuantity;
        private boolean available;
        private boolean lowStock;

        public AvailabilityResponse() {}
        public AvailabilityResponse(String bookId, String title, int availableStock, int requestedQuantity, boolean available, boolean lowStock) {
            this.bookId = bookId;
            this.title = title;
            this.availableStock = availableStock;
            this.requestedQuantity = requestedQuantity;
            this.available = available;
            this.lowStock = lowStock;
        }

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public int getAvailableStock() { return availableStock; }
        public void setAvailableStock(int availableStock) { this.availableStock = availableStock; }
        public int getRequestedQuantity() { return requestedQuantity; }
        public void setRequestedQuantity(int requestedQuantity) { this.requestedQuantity = requestedQuantity; }
        public boolean isAvailable() { return available; }
        public void setAvailable(boolean available) { this.available = available; }
        public boolean isLowStock() { return lowStock; }
        public void setLowStock(boolean lowStock) { this.lowStock = lowStock; }
    }
}
