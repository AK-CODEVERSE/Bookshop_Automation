package com.alexandria.bookshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Order entity demonstrating Composition (owns OrderItems) and Association
 * (linked to Customer, Employee handler, and Payment).
 */
@Entity
@Table(name = "orders", indexes = {
    @Index(name = "idx_orders_customer", columnList = "customer_id"),
    @Index(name = "idx_orders_created_at", columnList = "created_at"),
    @Index(name = "idx_orders_status", columnList = "status")
})
public class Order {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "invoice_number", nullable = false, unique = true, length = 64)
    private String invoiceNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Column(name = "customer_ref_id", length = 64)
    private String customerRefId;

    @Column(name = "customer_name", nullable = false, length = 150)
    private String customerName;

    @Column(name = "customer_email", nullable = false, length = 180)
    private String customerEmail;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<OrderItem> items = new ArrayList<>();

    @OneToOne(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private Payment payment;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "credits_used", nullable = false, precision = 10, scale = 2)
    private BigDecimal creditsUsed = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal tax = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    @Column(name = "credits_earned", nullable = false, precision = 10, scale = 2)
    private BigDecimal creditsEarned = BigDecimal.ZERO;

    @Column(nullable = false, length = 40)
    private String status = "Completed";

    @Column(name = "handled_by_role", nullable = false, length = 64)
    private String handledByRole;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "handled_by_employee_id")
    private Employee handledByEmployee;

    @Column(name = "created_at_label", length = 64)
    private String createdAtLabel;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public Order() {}

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    /**
     * Composition helper maintaining bidirectional consistency.
     */
    public void addItem(OrderItem item) {
        item.setOrder(this);
        this.items.add(item);
    }

    public void attachPayment(Payment payment) {
        payment.setOrder(this);
        this.payment = payment;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public String getCustomerRefId() { return customerRefId; }
    public void setCustomerRefId(String customerRefId) { this.customerRefId = customerRefId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }

    public Payment getPayment() { return payment; }
    public void setPayment(Payment payment) { this.payment = payment; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public BigDecimal getCreditsUsed() { return creditsUsed; }
    public void setCreditsUsed(BigDecimal creditsUsed) { this.creditsUsed = creditsUsed; }

    public BigDecimal getTax() { return tax; }
    public void setTax(BigDecimal tax) { this.tax = tax; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public BigDecimal getCreditsEarned() { return creditsEarned; }
    public void setCreditsEarned(BigDecimal creditsEarned) { this.creditsEarned = creditsEarned; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getHandledByRole() { return handledByRole; }
    public void setHandledByRole(String handledByRole) { this.handledByRole = handledByRole; }

    public Employee getHandledByEmployee() { return handledByEmployee; }
    public void setHandledByEmployee(Employee handledByEmployee) { this.handledByEmployee = handledByEmployee; }

    public String getCreatedAtLabel() { return createdAtLabel; }
    public void setCreatedAtLabel(String createdAtLabel) { this.createdAtLabel = createdAtLabel; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
