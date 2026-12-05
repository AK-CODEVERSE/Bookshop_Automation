package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "supply_shipment_items")
public class SupplyShipmentItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_id", nullable = false)
    private SupplyShipment shipment;

    @Column(name = "book_id", nullable = false, length = 64)
    private String bookId;

    @Column(name = "book_title", nullable = false, length = 255)
    private String bookTitle;

    @Column(nullable = false, length = 32)
    private String isbn;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "unit_wholesale_cost", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitWholesaleCost;

    public SupplyShipmentItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public SupplyShipment getShipment() { return shipment; }
    public void setShipment(SupplyShipment shipment) { this.shipment = shipment; }

    public String getBookId() { return bookId; }
    public void setBookId(String bookId) { this.bookId = bookId; }

    public String getBookTitle() { return bookTitle; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public BigDecimal getUnitWholesaleCost() { return unitWholesaleCost; }
    public void setUnitWholesaleCost(BigDecimal unitWholesaleCost) { this.unitWholesaleCost = unitWholesaleCost; }
}
