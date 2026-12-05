package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "vendor_order_items")
public class VendorOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendor_order_id", nullable = false)
    private VendorOrder vendorOrder;

    @Column(name = "book_id", nullable = false, length = 64)
    private String bookId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 255)
    private String author;

    @Column(nullable = false, length = 32)
    private String isbn;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "unit_wholesale_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitWholesalePrice;

    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    public VendorOrderItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public VendorOrder getVendorOrder() { return vendorOrder; }
    public void setVendorOrder(VendorOrder vendorOrder) { this.vendorOrder = vendorOrder; }

    public String getBookId() { return bookId; }
    public void setBookId(String bookId) { this.bookId = bookId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public BigDecimal getUnitWholesalePrice() { return unitWholesalePrice; }
    public void setUnitWholesalePrice(BigDecimal unitWholesalePrice) { this.unitWholesalePrice = unitWholesalePrice; }

    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
}
