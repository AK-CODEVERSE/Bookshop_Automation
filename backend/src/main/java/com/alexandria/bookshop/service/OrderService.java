package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.OrderDtos;
import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.payment.PaymentProcessor;
import com.alexandria.bookshop.payment.PaymentProcessorFactory;
import com.alexandria.bookshop.repository.BookRepository;
import com.alexandria.bookshop.repository.CustomerRepository;
import com.alexandria.bookshop.repository.OrderRepository;
import com.alexandria.bookshop.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final BigDecimal TAX_RATE = new BigDecimal("0.05");
    private static final BigDecimal CREDIT_EARN_RATE = new BigDecimal("0.05");
    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd · HH:mm");

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryService inventoryService;
    private final PaymentProcessorFactory paymentProcessorFactory;
    private final EntityMapper mapper;
    private final Random random = new Random();

    public OrderService(OrderRepository orderRepository,
                        BookRepository bookRepository,
                        CustomerRepository customerRepository,
                        PaymentRepository paymentRepository,
                        InventoryService inventoryService,
                        PaymentProcessorFactory paymentProcessorFactory,
                        EntityMapper mapper) {
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
        this.customerRepository = customerRepository;
        this.paymentRepository = paymentRepository;
        this.inventoryService = inventoryService;
        this.paymentProcessorFactory = paymentProcessorFactory;
        this.mapper = mapper;
    }

    public List<OrderDtos.OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    public List<OrderDtos.OrderResponse> getOrdersByCustomer(String customerId) {
        return orderRepository.findByCustomerRefIdOrderByCreatedAtDesc(customerId).stream()
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    public OrderDtos.OrderResponse getOrderById(String id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));
        return mapper.toOrderResponse(order);
    }

    @Transactional
    public OrderDtos.OrderResponse createOrder(OrderDtos.CreateOrderRequest req, String actor) {
        Order order = new Order();
        int numericCode = 1000 + random.nextInt(9000);
        String orderId = "ORD-" + numericCode;
        while (orderRepository.existsById(orderId)) {
            numericCode = 1000 + random.nextInt(9000);
            orderId = "ORD-" + numericCode;
        }
        order.setId(orderId);
        order.setInvoiceNumber("INV-2026-" + numericCode);
        order.setCreatedAt(LocalDateTime.now());
        order.setCreatedAtLabel(order.getCreatedAt().format(LABEL_FMT));
        order.setStatus("Completed");
        order.setHandledByRole(req.getHandledByRole() != null ? req.getHandledByRole() : "Customer Self-Checkout");

        // Resolve customer association if registered
        Customer customer = null;
        if (req.getCustomerId() != null && !req.getCustomerId().isBlank()) {
            customer = customerRepository.findById(req.getCustomerId()).orElse(null);
        }
        if (customer == null && req.getCustomerEmail() != null) {
            customer = customerRepository.findByEmailIgnoreCase(req.getCustomerEmail().trim()).orElse(null);
        }

        order.setCustomer(customer);
        order.setCustomerRefId(customer != null ? customer.getId()
                : (req.getCustomerId() != null && !req.getCustomerId().isBlank() ? req.getCustomerId() : "WALK-IN"));
        order.setCustomerName(req.getCustomerName().trim());
        order.setCustomerEmail(req.getCustomerEmail().trim());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderDtos.OrderItemRequest itemReq : req.getItems()) {
            Book book = bookRepository.findById(itemReq.getBookId())
                    .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + itemReq.getBookId()));

            // Transactional stock check & deduction (throws InsufficientStockException if insufficient)
            inventoryService.deductStockForSale(book, itemReq.getQuantity(), orderId, actor);

            BigDecimal unitPrice = book.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            OrderItem oi = new OrderItem();
            oi.setBook(book);
            oi.setTitle(book.getTitle());
            oi.setAuthor(book.getAuthor());
            oi.setIsbn(book.getIsbn());
            oi.setUnitPrice(unitPrice);
            oi.setQuantity(itemReq.getQuantity());
            oi.setLineTotal(lineTotal);
            order.addItem(oi);
        }

        BigDecimal requestedCredits = req.getCreditsUsed() != null ? req.getCreditsUsed() : BigDecimal.ZERO;
        if (requestedCredits.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Credits used cannot be negative");
        }
        if (customer != null && requestedCredits.compareTo(customer.getMembershipCredits()) > 0) {
            throw new BadRequestException("Requested credits exceed customer's available balance");
        }
        BigDecimal applicableCredits = requestedCredits.min(subtotal).setScale(2, RoundingMode.HALF_UP);
        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax).subtract(applicableCredits).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal creditsEarned = subtotal.multiply(CREDIT_EARN_RATE).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setCreditsUsed(applicableCredits);
        order.setTax(tax);
        order.setTotal(total);
        order.setCreditsEarned(creditsEarned);

        // Update customer membership credits
        if (customer != null) {
            if (applicableCredits.compareTo(BigDecimal.ZERO) > 0) {
                customer.redeemCredits(applicableCredits);
            }
            customer.addCredits(creditsEarned);
            customerRepository.save(customer);
        }

        // Polymorphic Payment Processing
        PaymentMethod method = PaymentMethod.fromString(req.getPaymentMethod());
        PaymentProcessor processor = paymentProcessorFactory.getProcessor(method);
        Payment payment = processor.processPayment(order, req.getPaymentDetails());
        order.attachPayment(payment);

        Order saved = orderRepository.save(order);
        log.info("Order [{}] created with invoice [{}] total ₹{} via {}",
                saved.getId(), saved.getInvoiceNumber(), saved.getTotal(), method.getLabel());
        return mapper.toOrderResponse(saved);
    }

    @Transactional
    public OrderDtos.OrderResponse cancelOrder(String orderId, String actor) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        if ("Cancelled".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Order " + orderId + " is already cancelled");
        }

        // Restore book stock atomically
        for (OrderItem item : order.getItems()) {
            inventoryService.restoreStockForCancellation(item.getBook(), item.getQuantity(), order.getId(), actor);
        }

        // Reverse membership credits if customer exists
        if (order.getCustomer() != null) {
            Customer customer = order.getCustomer();
            BigDecimal updatedBalance = customer.getMembershipCredits()
                    .subtract(order.getCreditsEarned())
                    .add(order.getCreditsUsed())
                    .max(BigDecimal.ZERO);
            customer.setMembershipCredits(updatedBalance);
            customerRepository.save(customer);
        }

        // Polymorphic Payment Refund
        if (order.getPayment() != null) {
            Payment payment = order.getPayment();
            PaymentProcessor processor = paymentProcessorFactory.getProcessor(payment.getPaymentMethod());
            processor.refundPayment(payment, "Order cancelled by " + (actor != null ? actor : "system"));
            paymentRepository.save(payment);
        }

        order.setStatus("Cancelled");
        Order saved = orderRepository.save(order);
        log.info("Order [{}] cancelled and stock/credits/payment reverted", orderId);
        return mapper.toOrderResponse(saved);
    }
}
