package com.alexandria.bookshop.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public class OperationsDtos {

    public static class DemandRequest {
        @NotBlank(message = "Customer ID is required")
        private String customerId;
        @NotBlank(message = "Customer name is required")
        private String customerName;
        @NotBlank(message = "Customer email is required")
        private String customerEmail;
        private String customerPhone;
        @NotBlank(message = "Book title is required")
        private String bookTitle;
        @NotBlank(message = "Book author is required")
        private String bookAuthor;
        private String isbn;
        private String genre;
        private String notes;
        private String urgency = "Standard";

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
    }

    public static class DemandStatusUpdateRequest {
        @NotBlank(message = "Status is required")
        private String status;
        private String vendorPoNumber;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getVendorPoNumber() { return vendorPoNumber; }
        public void setVendorPoNumber(String vendorPoNumber) { this.vendorPoNumber = vendorPoNumber; }
    }

    public static class DemandResponse {
        private String id;
        private String customerId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private String bookTitle;
        private String bookAuthor;
        private String isbn;
        private String genre;
        private String notes;
        private String urgency;
        private String status;
        private String createdAt;
        private String vendorPoNumber;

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
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
        public String getVendorPoNumber() { return vendorPoNumber; }
        public void setVendorPoNumber(String vendorPoNumber) { this.vendorPoNumber = vendorPoNumber; }
    }

    public static class VendorOrderItemDto {
        private String bookId;
        private String title;
        private String author;
        private String isbn;
        private int quantity;
        private double unitWholesalePrice;
        private double totalPrice;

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
        public double getUnitWholesalePrice() { return unitWholesalePrice; }
        public void setUnitWholesalePrice(double unitWholesalePrice) { this.unitWholesalePrice = unitWholesalePrice; }
        public double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }
    }

    public static class CreateVendorOrderRequest {
        private String placedByRole = "Manager";
        private String placedByName;
        private String placedById;
        private String vendorId = "VND-501";
        private String vendorCompany = "Apex Literary & University Distributors (Kolkata & National)";
        @NotEmpty(message = "Vendor order requires at least one item")
        private List<VendorOrderItemDto> items;
        private String priority = "Standard";
        private String expectedDeliveryDate;
        private String notes;
        private String linkedDemandId;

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
        public List<VendorOrderItemDto> getItems() { return items; }
        public void setItems(List<VendorOrderItemDto> items) { this.items = items; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getExpectedDeliveryDate() { return expectedDeliveryDate; }
        public void setExpectedDeliveryDate(String expectedDeliveryDate) { this.expectedDeliveryDate = expectedDeliveryDate; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getLinkedDemandId() { return linkedDemandId; }
        public void setLinkedDemandId(String linkedDemandId) { this.linkedDemandId = linkedDemandId; }
    }

    public static class VendorOrderStatusUpdateRequest {
        @NotBlank(message = "Status is required")
        private String status;
        private String carrier;
        private String trackingNumber;
        private String vendorNotes;
        private String expectedDeliveryDate;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getCarrier() { return carrier; }
        public void setCarrier(String carrier) { this.carrier = carrier; }
        public String getTrackingNumber() { return trackingNumber; }
        public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }
        public String getVendorNotes() { return vendorNotes; }
        public void setVendorNotes(String vendorNotes) { this.vendorNotes = vendorNotes; }
        public String getExpectedDeliveryDate() { return expectedDeliveryDate; }
        public void setExpectedDeliveryDate(String expectedDeliveryDate) { this.expectedDeliveryDate = expectedDeliveryDate; }
    }

    public static class VendorOrderResponse {
        private String id;
        private String orderNumber;
        private String placedByRole;
        private String placedByName;
        private String placedById;
        private String vendorId;
        private String vendorCompany;
        private List<VendorOrderItemDto> items;
        private int totalQuantity;
        private double totalAmount;
        private String status;
        private String priority;
        private String orderDate;
        private String expectedDeliveryDate;
        private String confirmedDate;
        private String dispatchDate;
        private String deliveredDate;
        private String carrier;
        private String trackingNumber;
        private String notes;
        private String vendorNotes;
        private String linkedDemandId;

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
        public List<VendorOrderItemDto> getItems() { return items; }
        public void setItems(List<VendorOrderItemDto> items) { this.items = items; }
        public int getTotalQuantity() { return totalQuantity; }
        public void setTotalQuantity(int totalQuantity) { this.totalQuantity = totalQuantity; }
        public double getTotalAmount() { return totalAmount; }
        public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }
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

    public static class ShipmentItemDto {
        private String bookId;
        private String bookTitle;
        private String isbn;
        private int quantity;
        private double unitWholesaleCost;

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getBookTitle() { return bookTitle; }
        public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
        public String getIsbn() { return isbn; }
        public void setIsbn(String isbn) { this.isbn = isbn; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
        public double getUnitWholesaleCost() { return unitWholesaleCost; }
        public void setUnitWholesaleCost(double unitWholesaleCost) { this.unitWholesaleCost = unitWholesaleCost; }
    }

    public static class CreateShipmentRequest {
        private String vendorId = "VND-501";
        private String vendorCompany = "Apex Literary & University Distributors (Kolkata & National)";
        @NotEmpty(message = "Shipment must contain at least one item")
        private List<ShipmentItemDto> items;
        private String status = "Arrived at Store";
        private String trackingNumber;
        private String carrier;
        private String dispatchDate;
        private String estimatedDeliveryDate;
        private String notes;
        private String purchaseOrderId;

        public String getVendorId() { return vendorId; }
        public void setVendorId(String vendorId) { this.vendorId = vendorId; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
        public List<ShipmentItemDto> getItems() { return items; }
        public void setItems(List<ShipmentItemDto> items) { this.items = items; }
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
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getPurchaseOrderId() { return purchaseOrderId; }
        public void setPurchaseOrderId(String purchaseOrderId) { this.purchaseOrderId = purchaseOrderId; }
    }

    public static class ShipmentResponse {
        private String id;
        private String vendorId;
        private String vendorCompany;
        private List<ShipmentItemDto> items;
        private double totalWholesaleValue;
        private String status;
        private String trackingNumber;
        private String carrier;
        private String dispatchDate;
        private String estimatedDeliveryDate;
        private String receivedDate;
        private String notes;
        private String purchaseOrderId;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getVendorId() { return vendorId; }
        public void setVendorId(String vendorId) { this.vendorId = vendorId; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
        public List<ShipmentItemDto> getItems() { return items; }
        public void setItems(List<ShipmentItemDto> items) { this.items = items; }
        public double getTotalWholesaleValue() { return totalWholesaleValue; }
        public void setTotalWholesaleValue(double totalWholesaleValue) { this.totalWholesaleValue = totalWholesaleValue; }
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

    public static class ReviewRequest {
        private String bookId;
        private String bookTitle;
        @NotBlank(message = "Customer ID is required")
        private String customerId;
        @NotBlank(message = "Customer name is required")
        private String customerName;
        @Min(1) @Max(5)
        private int rating = 5;
        @NotBlank(message = "Comment is required")
        private String comment;
        private boolean verifiedPurchase = true;

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getBookTitle() { return bookTitle; }
        public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public int getRating() { return rating; }
        public void setRating(int rating) { this.rating = rating; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
        public boolean isVerifiedPurchase() { return verifiedPurchase; }
        public void setVerifiedPurchase(boolean verifiedPurchase) { this.verifiedPurchase = verifiedPurchase; }
    }

    public static class ReviewResponse {
        private String id;
        private String bookId;
        private String bookTitle;
        private String customerId;
        private String customerName;
        private int rating;
        private String comment;
        private String createdAt;
        private boolean verifiedPurchase;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getBookTitle() { return bookTitle; }
        public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public int getRating() { return rating; }
        public void setRating(int rating) { this.rating = rating; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
        public boolean isVerifiedPurchase() { return verifiedPurchase; }
        public void setVerifiedPurchase(boolean verifiedPurchase) { this.verifiedPurchase = verifiedPurchase; }
    }
}
