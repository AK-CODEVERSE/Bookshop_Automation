package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vendor_orders")
public class VendorOrder {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "order_number", nullable = false, unique = true, length = 64)
    private String orderNumber;

    @Column(name = "placed_by_role", nullable = false, length = 32)
    private String placedByRole;

    @Column(name = "placed_by_name", nullable = false, length = 150)
    private String placedByName;

    @Column(name = "placed_by_id", nullable = false, length = 64)
    private String placedById;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(name = "vendor_company", nullable = false, length = 255)
    private String vendorCompany;

    @OneToMany(mappedBy = "vendorOrder", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<VendorOrderItem> items = new ArrayList<>();

    @Column(name = "total_quantity", nullable = false)
    private int totalQuantity;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(nullable = false, length = 64)
    private String status = "Pending Confirmation";

    @Column(nullable = false, length = 40)
    private String priority = "Standard";

    @Column(name = "order_date", nullable = false, length = 32)
    private String orderDate;

    @Column(name = "expected_delivery_date", length = 32)
    private String expectedDeliveryDate;

    @Column(name = "confirmed_date", length = 32)
    private String confirmedDate;

    @Column(name = "dispatch_date", length = 32)
    private String dispatchDate;

    @Column(name = "delivered_date", length = 32)
    private String deliveredDate;

    @Column(length = 120)
    private String carrier;

    @Column(name = "tracking_number", length = 120)
    private String trackingNumber;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "vendor_notes", columnDefinition = "TEXT")
    private String vendorNotes;

    @Column(name = "linked_demand_id", length = 64)
    private String linkedDemandId;

    public VendorOrder() {}

    public void addItem(VendorOrderItem item) {
        item.setVendorOrder(this);
        this.items.add(item);
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public String getPlacedByRole() { return placedByRole; }
    public void setPlacedByRole(String placedByRole) { this.placedByRole = placedByRole; }

    public String getPlacedByName() { return placedByName; }
    public void setPlacedByName(String placedByName) { this.placedByName = placedByName; }

    public String getPlacedById() { return placedById; }
    public void setPlacedById(String placedById) { this.placedById = placedById; }

    public String getVendorId() { return vendorId; }
    public void setVendorId(String vendorId) { this.vendorId = vendorId; }

    public String getVendorCompany() { return vendorCompany; }
    public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }

    public List<VendorOrderItem> getItems() { return items; }
    public void setItems(List<VendorOrderItem> items) { this.items = items; }

    public int getTotalQuantity() { return totalQuantity; }
    public void setTotalQuantity(int totalQuantity) { this.totalQuantity = totalQuantity; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getOrderDate() { return orderDate; }
    public void setOrderDate(String orderDate) { this.orderDate = orderDate; }

    public String getExpectedDeliveryDate() { return expectedDeliveryDate; }
    public void setExpectedDeliveryDate(String expectedDeliveryDate) { this.expectedDeliveryDate = expectedDeliveryDate; }

    public String getConfirmedDate() { return confirmedDate; }
    public void setConfirmedDate(String confirmedDate) { this.confirmedDate = confirmedDate; }

    public String getDispatchDate() { return dispatchDate; }
    public void setDispatchDate(String dispatchDate) { this.dispatchDate = dispatchDate; }

    public String getDeliveredDate() { return deliveredDate; }
    public void setDeliveredDate(String deliveredDate) { this.deliveredDate = deliveredDate; }

    public String getCarrier() { return carrier; }
    public void setCarrier(String carrier) { this.carrier = carrier; }

    public String getTrackingNumber() { return trackingNumber; }
    public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getVendorNotes() { return vendorNotes; }
    public void setVendorNotes(String vendorNotes) { this.vendorNotes = vendorNotes; }

    public String getLinkedDemandId() { return linkedDemandId; }
    public void setLinkedDemandId(String linkedDemandId) { this.linkedDemandId = linkedDemandId; }
}
