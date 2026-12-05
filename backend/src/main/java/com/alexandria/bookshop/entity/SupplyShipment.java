package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "supply_shipments")
public class SupplyShipment {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(name = "vendor_company", nullable = false, length = 255)
    private String vendorCompany;

    @OneToMany(mappedBy = "shipment", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<SupplyShipmentItem> items = new ArrayList<>();

    @Column(name = "total_wholesale_value", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalWholesaleValue;

    @Column(nullable = false, length = 64)
    private String status;

    @Column(name = "tracking_number", nullable = false, length = 120)
    private String trackingNumber;

    @Column(length = 120)
    private String carrier;

    @Column(name = "dispatch_date", nullable = false, length = 64)
    private String dispatchDate;

    @Column(name = "estimated_delivery_date", length = 64)
    private String estimatedDeliveryDate;

    @Column(name = "received_date", length = 64)
    private String receivedDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "purchase_order_id", length = 64)
    private String purchaseOrderId;

    public SupplyShipment() {}

    public void addItem(SupplyShipmentItem item) {
        item.setShipment(this);
        this.items.add(item);
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getVendorId() { return vendorId; }
    public void setVendorId(String vendorId) { this.vendorId = vendorId; }

    public String getVendorCompany() { return vendorCompany; }
    public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }

    public List<SupplyShipmentItem> getItems() { return items; }
    public void setItems(List<SupplyShipmentItem> items) { this.items = items; }

    public BigDecimal getTotalWholesaleValue() { return totalWholesaleValue; }
    public void setTotalWholesaleValue(BigDecimal totalWholesaleValue) { this.totalWholesaleValue = totalWholesaleValue; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTrackingNumber() { return trackingNumber; }
    public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }

    public String getCarrier() { return carrier; }
    public void setCarrier(String carrier) { this.carrier = carrier; }

    public String getDispatchDate() { return dispatchDate; }
    public void setDispatchDate(String dispatchDate) { this.dispatchDate = dispatchDate; }

    public String getEstimatedDeliveryDate() { return estimatedDeliveryDate; }
    public void setEstimatedDeliveryDate(String estimatedDeliveryDate) { this.estimatedDeliveryDate = estimatedDeliveryDate; }

    public String getReceivedDate() { return receivedDate; }
    public void setReceivedDate(String receivedDate) { this.receivedDate = receivedDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getPurchaseOrderId() { return purchaseOrderId; }
    public void setPurchaseOrderId(String purchaseOrderId) { this.purchaseOrderId = purchaseOrderId; }
}
