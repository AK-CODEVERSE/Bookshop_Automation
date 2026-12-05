package com.alexandria.bookshop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public class OrderDtos {

    public static class OrderItemRequest {
        @NotBlank(message = "Book ID is required")
        private String bookId;

        @Min(value = 1, message = "Quantity must be at least 1")
        private int quantity;

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }

    public static class CreateOrderRequest {
        private String customerId;

        @NotBlank(message = "Customer name is required")
        private String customerName;

        @NotBlank(message = "Customer email is required")
        @Email(message = "Valid customer email is required")
        private String customerEmail;

        @NotEmpty(message = "Order must contain at least one book")
        @Valid
        private List<OrderItemRequest> items;

        @DecimalMin(value = "0.0", message = "Credits used cannot be negative")
        private BigDecimal creditsUsed = BigDecimal.ZERO;

        @NotBlank(message = "Payment method is required")
        private String paymentMethod;

        private String paymentDetails;
        private String handledByRole = "Customer Self-Checkout";

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getCustomerEmail() { return customerEmail; }
        public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
        public List<OrderItemRequest> getItems() { return items; }
        public void setItems(List<OrderItemRequest> items) { this.items = items; }
        public BigDecimal getCreditsUsed() { return creditsUsed; }
        public void setCreditsUsed(BigDecimal creditsUsed) { this.creditsUsed = creditsUsed; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getPaymentDetails() { return paymentDetails; }
        public void setPaymentDetails(String paymentDetails) { this.paymentDetails = paymentDetails; }
        public String getHandledByRole() { return handledByRole; }
        public void setHandledByRole(String handledByRole) { this.handledByRole = handledByRole; }
    }

    public static class OrderItemResponse {
        private String bookId;
        private String title;
        private String author;
        private String isbn;
        private double price;
        private int quantity;

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
        public String getIsbn() { return isbn; }
        public void setIsbn(String isbn) { this.isbn = isbn; }
        public double getPrice() { return price; }
        public void setPrice(double price) { this.price = price; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }

    public static class OrderResponse {
        private String id;
        private String customerId;
        private String customerName;
        private String customerEmail;
        private List<OrderItemResponse> items;
        private double subtotal;
        private double creditsUsed;
        private double tax;
        private double total;
        private double creditsEarned;
        private String paymentMethod;
        private String paymentDetails;
        private String paymentStatus;
        private String transactionReference;
        private String status;
        private String createdAt;
        private String handledByRole;
        private String invoiceNumber;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getCustomerEmail() { return customerEmail; }
        public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
        public List<OrderItemResponse> getItems() { return items; }
        public void setItems(List<OrderItemResponse> items) { this.items = items; }
        public double getSubtotal() { return subtotal; }
        public void setSubtotal(double subtotal) { this.subtotal = subtotal; }
        public double getCreditsUsed() { return creditsUsed; }
        public void setCreditsUsed(double creditsUsed) { this.creditsUsed = creditsUsed; }
        public double getTax() { return tax; }
        public void setTax(double tax) { this.tax = tax; }
        public double getTotal() { return total; }
        public void setTotal(double total) { this.total = total; }
        public double getCreditsEarned() { return creditsEarned; }
        public void setCreditsEarned(double creditsEarned) { this.creditsEarned = creditsEarned; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getPaymentDetails() { return paymentDetails; }
        public void setPaymentDetails(String paymentDetails) { this.paymentDetails = paymentDetails; }
        public String getPaymentStatus() { return paymentStatus; }
        public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
        public String getTransactionReference() { return transactionReference; }
        public void setTransactionReference(String transactionReference) { this.transactionReference = transactionReference; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
        public String getHandledByRole() { return handledByRole; }
        public void setHandledByRole(String handledByRole) { this.handledByRole = handledByRole; }
        public String getInvoiceNumber() { return invoiceNumber; }
        public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }
    }

    public static class PaymentProcessRequest {
        @NotBlank(message = "Order ID is required")
        private String orderId;
        @NotBlank(message = "Payment method is required")
        private String paymentMethod;
        private String paymentDetails;

        public String getOrderId() { return orderId; }
        public void setOrderId(String orderId) { this.orderId = orderId; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getPaymentDetails() { return paymentDetails; }
        public void setPaymentDetails(String paymentDetails) { this.paymentDetails = paymentDetails; }
    }

    public static class PaymentResponse {
        private Long id;
        private String orderId;
        private String invoiceNumber;
        private String paymentMethod;
        private double amount;
        private String status;
        private String transactionReference;
        private String paymentDetails;
        private String processedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getOrderId() { return orderId; }
        public void setOrderId(String orderId) { this.orderId = orderId; }
        public String getInvoiceNumber() { return invoiceNumber; }
        public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public double getAmount() { return amount; }
        public void setAmount(double amount) { this.amount = amount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getTransactionReference() { return transactionReference; }
        public void setTransactionReference(String transactionReference) { this.transactionReference = transactionReference; }
        public String getPaymentDetails() { return paymentDetails; }
        public void setPaymentDetails(String paymentDetails) { this.paymentDetails = paymentDetails; }
        public String getProcessedAt() { return processedAt; }
        public void setProcessedAt(String processedAt) { this.processedAt = processedAt; }
    }
}
